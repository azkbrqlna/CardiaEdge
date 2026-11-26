from __future__ import annotations

import asyncio
import hashlib
import json
import re
from collections import OrderedDict
from typing import Any, Callable, Optional

from google import genai
from google.genai import types

from app.schemas import GeneratePlanRequest, LLMPlanPayload, RecoveryPlanResponse
from app.services.fallback_plans import get_fallback_plan

_SYSTEM_INSTRUCTION = (
    "Anda adalah CardiaEdge Recovery Coach, pendamping kebugaran dan kesadaran stres otonom. "
    "Susun protokol pemulihan dalam Bahasa Indonesia yang hangat, suportif, realistis untuk pelajar "
    "maupun pekerja, dan berbasis regulasi napas serta kebiasaan harian. "
    "DILARANG KERAS mendiagnosis penyakit jantung atau kondisi medis, mengklaim penyembuhan klinis, "
    "atau menyarankan obat-obatan maupun suplemen. "
    "Keluarkan JSON valid yang tepat sesuai skema: satu immediate_action (3–5 menit, 3–4 langkah) "
    "dan tepat 7 item plan untuk hari 1 sampai 7 secara unik."
)

_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE)


def parse_llm_plan_json(raw_text: str) -> LLMPlanPayload:
    """Parse dan validasi ketat JSON keluaran Gemini menjadi LLMPlanPayload."""
    cleaned = _FENCE_RE.sub("", (raw_text or "").strip())
    data = json.loads(cleaned)
    return LLMPlanPayload.model_validate(data)


def build_plan_prompt(req: GeneratePlanRequest) -> str:
    """Bangun prompt terstruktur dari ringkasan metrik tanpa data identitas pengguna."""
    triggers = "; ".join(req.analysis.top_triggers) if req.analysis.top_triggers else "Tidak ada pemicu spesifik"
    return (
        "Buatkan rencana pemulihan stres otonom berdasarkan hasil skrining kebugaran berikut:\n"
        f"- Profil Otonom: {req.analysis.profile_name}\n"
        f"- Tingkat Risiko: {req.analysis.risk_level}\n"
        f"- Autonomic Stress Score: {req.analysis.stress_score}/100\n"
        f"- Keseimbangan Simpatetik: {req.analysis.sympathetic_pct}%\n"
        f"- Denyut Jantung (BPM): {req.input.heart_rate_bpm}\n"
        f"- RMSSD (ms): {req.input.rmssd_ms}\n"
        f"- Durasi Tidur (jam): {req.input.sleep_hours}\n"
        f"- Asupan Kafein (cangkir): {req.input.caffeine_cups}\n"
        f"- Konteks Aktivitas: {req.input.activity_context}\n"
        f"- Pemicu Utama: {triggers}\n\n"
        "Ketentuan wajib:\n"
        "1. immediate_action: teknik pernapasan 3–5 menit yang bisa langsung dilakukan di kursi sekarang "
        "(utamakan Cyclic Sighing, Box Breathing (4-4-4-4), Pernapasan 4-7-8 Ringan, atau Coherent Breathing (5-5)), "
        "dengan 3–4 langkah jelas dan rationale singkat.\n"
        "2. plan: tepat 7 hari (day 1 sampai 7 unik), masing-masing berisi title, description singkat praktis, "
        "breathing_technique, dan estimated_minutes (1–60).\n"
        "3. Bahasa Indonesia natural, menenangkan, tanpa diagnosis medis dan tanpa saran obat."
    )


def make_cache_key(req: GeneratePlanRequest) -> str:
    payload = {
        "input": req.input.model_dump(),
        "analysis": req.analysis.model_dump(),
    }
    canonical = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


class RecoveryCoachService:
    """Layanan pembangkit protokol pemulihan 7 hari via Gemini + cache + fallback statis."""

    def __init__(
        self,
        api_key: str,
        model_name: str = "gemini-2.5-flash",
        timeout_seconds: float = 15.0,
        max_retries: int = 1,
        cache_maxsize: int = 256,
        generate_fn: Optional[Callable[[str], str]] = None,
    ) -> None:
        self.api_key = (api_key or "").strip()
        self.model_name = (model_name or "gemini-2.5-flash").strip()
        self.timeout_seconds = timeout_seconds
        self.max_retries = max_retries
        self.cache_maxsize = cache_maxsize
        self._cache: OrderedDict[str, RecoveryPlanResponse] = OrderedDict()
        self._generate_fn = generate_fn
        self._client: Optional[genai.Client] = None

        if self._generate_fn is None and self.api_key:
            self._client = genai.Client(api_key=self.api_key)

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key) or self._generate_fn is not None

    def _call_gemini_sync(self, prompt: str) -> str:
        if self._generate_fn is not None:
            return self._generate_fn(prompt)

        if self._client is None:
            raise RuntimeError("Gemini client belum terkonfigurasi.")

        config = types.GenerateContentConfig(
            system_instruction=_SYSTEM_INSTRUCTION,
            temperature=0.4,
            response_mime_type="application/json",
            response_schema=LLMPlanPayload,
        )
        response = self._client.models.generate_content(
            model=self.model_name,
            contents=prompt,
            config=config,
        )
        if getattr(response, "parsed", None) is not None and isinstance(response.parsed, LLMPlanPayload):
            return response.parsed.model_dump_json()
        return response.text or ""

    def _get_cached(self, key: str) -> Optional[RecoveryPlanResponse]:
        cached = self._cache.get(key)
        if cached is not None:
            self._cache.move_to_end(key)
            return cached.model_copy(deep=True)
        return None

    def _set_cached(self, key: str, value: RecoveryPlanResponse) -> None:
        self._cache[key] = value.model_copy(deep=True)
        self._cache.move_to_end(key)
        while len(self._cache) > self.cache_maxsize:
            self._cache.popitem(last=False)

    async def generate_plan(self, req: GeneratePlanRequest) -> RecoveryPlanResponse:
        cache_key = make_cache_key(req)
        cached = self._get_cached(cache_key)
        if cached is not None:
            return cached

        if not self.is_configured:
            return get_fallback_plan(req.analysis.profile_name)

        prompt = build_plan_prompt(req)
        attempts = 1 + max(0, self.max_retries)

        for _ in range(attempts):
            try:
                raw_text = await asyncio.wait_for(
                    asyncio.to_thread(self._call_gemini_sync, prompt),
                    timeout=self.timeout_seconds,
                )
                parsed: LLMPlanPayload = parse_llm_plan_json(raw_text)
                result = RecoveryPlanResponse(
                    source="gemini",
                    immediate_action=parsed.immediate_action,
                    plan=parsed.plan,
                )
                self._set_cached(cache_key, result)
                return result
            except Exception:
                # Jangan log metrik/isi prompt biometrik; lanjut retry atau fallback.
                continue

        return get_fallback_plan(req.analysis.profile_name)
