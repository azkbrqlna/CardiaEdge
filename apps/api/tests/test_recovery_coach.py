from __future__ import annotations

import asyncio
import json
import time

import pytest
from pydantic import ValidationError

from app.schemas import GeneratePlanRequest
from app.services.fallback_plans import get_fallback_plan
from app.services.llm_service import RecoveryCoachService, parse_llm_plan_json

PROFILES = [
    "Fight-or-Flight Overload",
    "Exhausted & Depleted",
    "Stimulated & Tense",
    "Rest-and-Digest Balanced",
]


def _sample_request(profile_name: str = "Fight-or-Flight Overload") -> GeneratePlanRequest:
    return GeneratePlanRequest(
        input={
            "heart_rate_bpm": 96.0,
            "rmssd_ms": 18.5,
            "sdnn_ms": 26.0,
            "pnn50_pct": 4.0,
            "lf_hf_ratio": 3.8,
            "signal_quality": 91,
            "irregular_rhythm_flag": False,
            "sleep_hours": 4.5,
            "caffeine_cups": 3,
            "activity_context": "Kurang Tidur",
        },
        analysis={
            "profile_name": profile_name,
            "stress_score": 82.0,
            "sympathetic_pct": 78,
            "risk_level": "Severe",
            "top_triggers": ["Dominasi saraf simpatetik (mode Fight-or-Flight)"],
        },
    )


def _valid_llm_json() -> str:
    return json.dumps(
        {
            "immediate_action": {
                "title": "Jeda Napas Terpandu 3 Menit",
                "technique": "Cyclic Sighing",
                "duration_minutes": 3,
                "steps": [
                    "Duduk tegak santai di kursi.",
                    "Tarik napas dua kali beruntun lewat hidung.",
                    "Hembuskan perlahan lewat mulut dua kali lebih lama.",
                ],
                "rationale": "Hembusan panjang merangsang saraf vagus untuk menurunkan ketegangan.",
            },
            "plan": [
                {
                    "day": day,
                    "title": f"Hari {day}: Latihan Regulasi",
                    "description": f"Lakukan latihan napas ringan selama sesi hari ke-{day}.",
                    "breathing_technique": "Cyclic Sighing",
                    "estimated_minutes": 5,
                }
                for day in [7, 2, 5, 1, 6, 3, 4]  # intentionally unsorted to verify sorting
            ],
        },
        ensure_ascii=False,
    )


@pytest.mark.parametrize("profile", PROFILES + ["Unknown Profile"])
def test_fallback_plans_valid_for_all_profiles(profile: str):
    plan_res = get_fallback_plan(profile)
    assert plan_res.source == "fallback"
    assert 3 <= plan_res.immediate_action.duration_minutes <= 5
    assert 3 <= len(plan_res.immediate_action.steps) <= 4
    assert [d.day for d in plan_res.plan] == [1, 2, 3, 4, 5, 6, 7]


def test_parse_llm_plan_json_strips_fences_and_sorts_days():
    fenced = f"```json\n{_valid_llm_json()}\n```"
    parsed = parse_llm_plan_json(fenced)
    assert [d.day for d in parsed.plan] == [1, 2, 3, 4, 5, 6, 7]


def test_parse_llm_plan_json_rejects_duplicate_or_missing_days():
    bad = json.loads(_valid_llm_json())
    bad["plan"][0]["day"] = 2  # duplicate day 2, missing day 7
    with pytest.raises(ValidationError):
        parse_llm_plan_json(json.dumps(bad))


def test_coach_service_retries_once_and_caches():
    calls = 0

    def flaky_gemini(_prompt: str) -> str:
        nonlocal calls
        calls += 1
        if calls == 1:
            return "{invalid json"
        return _valid_llm_json()

    service = RecoveryCoachService(api_key="dummy", max_retries=1, generate_fn=flaky_gemini)
    req = _sample_request()

    res1 = asyncio.run(service.generate_plan(req))
    assert res1.source == "gemini"
    assert calls == 2

    # Identical request should hit cache without calling Gemini again
    res2 = asyncio.run(service.generate_plan(req))
    assert res2.source == "gemini"
    assert calls == 2


def test_coach_service_falls_back_on_error_or_timeout():
    def always_fail(_prompt: str) -> str:
        raise RuntimeError("Gemini quota exceeded")

    fail_service = RecoveryCoachService(api_key="dummy", max_retries=1, generate_fn=always_fail)
    res_err = asyncio.run(fail_service.generate_plan(_sample_request("Exhausted & Depleted")))
    assert res_err.source == "fallback"
    assert res_err.immediate_action.technique == "Pernapasan 4-7-8 Ringan"

    def slow_gemini(_prompt: str) -> str:
        time.sleep(0.3)
        return _valid_llm_json()

    timeout_service = RecoveryCoachService(
        api_key="dummy",
        timeout_seconds=0.05,
        max_retries=0,
        generate_fn=slow_gemini,
    )
    res_to = asyncio.run(timeout_service.generate_plan(_sample_request("Stimulated & Tense")))
    assert res_to.source == "fallback"
    assert res_to.immediate_action.technique == "Box Breathing (4-4-4-4)"


def test_generate_plan_endpoint_returns_200_fallback_when_gemini_fails(client):
    original_coach = client.app.state.coach_service
    client.app.state.coach_service = RecoveryCoachService(
        api_key="dummy",
        max_retries=1,
        generate_fn=lambda _p: (_ for _ in ()).throw(RuntimeError("upstream down")),
    )
    try:
        req_dict = _sample_request("Fight-or-Flight Overload").model_dump()
        res = client.post("/api/v1/generate-plan", json=req_dict)
        assert res.status_code == 200
        body = res.json()
        assert body["source"] == "fallback"
        assert [d["day"] for d in body["plan"]] == [1, 2, 3, 4, 5, 6, 7]
    finally:
        client.app.state.coach_service = original_coach
