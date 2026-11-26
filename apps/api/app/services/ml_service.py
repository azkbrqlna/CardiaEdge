from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List

import joblib
import numpy as np
import pandas as pd

from app.schemas import (
    AnalysisResult,
    AutonomicRadar,
    RiskLevel,
    ScanMetricsInput,
    SimulateBaselineSummary,
    SimulateModifiedSummary,
    SimulateRequest,
    SimulateResponse,
)

NUMERIC_FEATURES = [
    "heart_rate_bpm",
    "rmssd_ms",
    "sdnn_ms",
    "pnn50_pct",
    "lf_hf_ratio",
    "sleep_hours",
    "caffeine_cups",
]
ALL_FEATURES = NUMERIC_FEATURES + ["activity_context"]

NON_DIAGNOSTIC_DISCLAIMER = (
    "Hasil ini adalah skrining kebugaran berbasis rPPG kamera, bukan diagnosis medis atau pengganti EKG klinis."
)

DEFAULT_MODELS_DIR = Path(__file__).resolve().parent.parent / "models"


def compute_autonomic_balance(lf_hf_ratio: float, rmssd_ms: float) -> tuple[int, int]:
    """Hitung persentase dominasi Simpatetik vs Parasimpatetik sesuai rancangan.md §5.3."""
    raw = 100.0 * (
        0.65 * (lf_hf_ratio / (1.0 + lf_hf_ratio))
        + 0.35 * (1.0 - min(rmssd_ms, 80.0) / 80.0)
    )
    sympathetic = int(round(float(np.clip(raw, 15.0, 85.0))))
    parasympathetic = 100 - sympathetic
    return sympathetic, parasympathetic


def compute_radar_metrics(data: ScanMetricsInput) -> AutonomicRadar:
    """Hitung 4 dimensi Radar Otonom (0–100, makin tinggi makin bugar) sesuai rancangan.md §5.4."""
    vagal_tone = min(100, int(round(100.0 * (data.rmssd_ms / 70.0))))
    autonomic_balance = int(round(100.0 * (1.0 / (1.0 + data.lf_hf_ratio / 1.5))))

    if 55.0 <= data.heart_rate_bpm <= 75.0:
        bpm_dist = 0.0
    elif data.heart_rate_bpm < 55.0:
        bpm_dist = 55.0 - data.heart_rate_bpm
    else:
        bpm_dist = data.heart_rate_bpm - 75.0
    cardiac_calm = max(0, int(round(100.0 - 2.2 * bpm_dist)))

    sdnn_part = min(100.0, 100.0 * data.sdnn_ms / 80.0)
    if 7.0 <= data.sleep_hours <= 9.0:
        sleep_dist = 0.0
    elif data.sleep_hours < 7.0:
        sleep_dist = 7.0 - data.sleep_hours
    else:
        sleep_dist = data.sleep_hours - 9.0
    sleep_part = max(0.0, 100.0 - 25.0 * sleep_dist)
    recovery_readiness = int(round(0.5 * sdnn_part + 0.5 * sleep_part))

    return AutonomicRadar(
        vagal_tone=int(np.clip(vagal_tone, 0, 100)),
        autonomic_balance=int(np.clip(autonomic_balance, 0, 100)),
        cardiac_calm=int(np.clip(cardiac_calm, 0, 100)),
        recovery_readiness=int(np.clip(recovery_readiness, 0, 100)),
    )


def compute_risk_level(stress_score: float, data: ScanMetricsInput) -> RiskLevel:
    """Tentukan tingkat risiko dengan konteks olahraga & override keselamatan (rancangan.md §5.3)."""
    if stress_score >= 80.0:
        risk: RiskLevel = "Severe"
    elif stress_score >= 60.0:
        risk = "High"
    elif stress_score >= 30.0:
        risk = "Moderate"
    else:
        risk = "Low"

    is_post_exercise = data.activity_context == "Pasca Olahraga"
    if is_post_exercise and risk == "Severe":
        risk = "High"

    if not is_post_exercise:
        high_resting_hr = data.activity_context == "Istirahat" and data.heart_rate_bpm >= 115.0
        severe_depletion = data.rmssd_ms < 15.0 and data.sleep_hours < 4.5
        if (high_resting_hr or severe_depletion) and risk in ("Low", "Moderate"):
            risk = "High"

    return risk


def compute_top_triggers(data: ScanMetricsInput) -> List[str]:
    """Ekstrak maks 3 pemicu stres otonom berdasarkan jarak dari ambang (rancangan.md §5.5)."""
    candidates: List[tuple[float, str]] = []

    if data.lf_hf_ratio >= 2.5:
        candidates.append((data.lf_hf_ratio - 2.5, "Dominasi saraf simpatetik (mode Fight-or-Flight)"))
    if data.rmssd_ms < 25.0:
        candidates.append(((25.0 - data.rmssd_ms) / 5.0, "Variabilitas detak (RMSSD) rendah — tanda kelelahan pemulihan"))
    if data.activity_context != "Pasca Olahraga" and data.heart_rate_bpm >= 95.0:
        candidates.append(((data.heart_rate_bpm - 95.0) / 10.0, "Denyut jantung istirahat tergolong tinggi"))
    if data.sleep_hours < 6.5:
        candidates.append((6.5 - data.sleep_hours, "Durasi tidur kurang menghambat pemulihan otonom"))
    if data.caffeine_cups >= 3:
        candidates.append((float(data.caffeine_cups - 2), "Asupan kafein tinggi memicu stimulasi jantung"))
    if data.sdnn_ms < 30.0:
        candidates.append(((30.0 - data.sdnn_ms) / 6.0, "Daya adaptasi stres keseluruhan (SDNN) menurun"))

    if data.activity_context == "Pasca Olahraga" and data.heart_rate_bpm >= 100.0:
        candidates.append((0.1, "Peningkatan denyut jantung pasca olahraga merupakan respons fisiologis wajar"))

    if not candidates:
        return ["Keseimbangan saraf otonommu tergolong stabil"]

    candidates.sort(key=lambda item: item[0], reverse=True)
    return [text for _, text in candidates[:3]]


class AutonomicMLService:
    """Layanan inferensi deterministik K-Means & Random Forest untuk metrik HRV."""

    def __init__(self, models_dir: Path = DEFAULT_MODELS_DIR) -> None:
        self.models_dir = Path(models_dir)
        self.cluster_scaler = joblib.load(self.models_dir / "cluster_scaler.joblib")
        self.kmeans_profile = joblib.load(self.models_dir / "kmeans_profile.joblib")
        self.rf_preprocessor = joblib.load(self.models_dir / "rf_preprocessor.joblib")
        self.rf_stress = joblib.load(self.models_dir / "rf_stress.joblib")

        self.profile_map: Dict[str, Any] = json.loads(
            (self.models_dir / "profile_map.json").read_text(encoding="utf-8")
        )
        metrics_data: Dict[str, Any] = json.loads(
            (self.models_dir / "metrics.json").read_text(encoding="utf-8")
        )
        self.model_version: str = str(metrics_data.get("model_version", "unknown"))

    def _to_dataframe(self, data: ScanMetricsInput) -> pd.DataFrame:
        return pd.DataFrame([data.model_dump()])[ALL_FEATURES]

    def analyze(self, data: ScanMetricsInput) -> AnalysisResult:
        df = self._to_dataframe(data)

        x_rf = self.rf_preprocessor.transform(df)
        raw_score = float(self.rf_stress.predict(x_rf)[0])
        stress_score = round(float(np.clip(raw_score, 0.0, 100.0)), 1)

        x_cluster = self.cluster_scaler.transform(df[NUMERIC_FEATURES])
        profile_id = int(self.kmeans_profile.predict(x_cluster)[0])
        profile_meta = self.profile_map[str(profile_id)]

        sympathetic_pct, parasympathetic_pct = compute_autonomic_balance(
            data.lf_hf_ratio, data.rmssd_ms
        )
        risk_level = compute_risk_level(stress_score, data)
        is_post_exercise = data.activity_context == "Pasca Olahraga"

        show_professional_help = (
            risk_level == "Severe"
            or (
                not is_post_exercise
                and (data.heart_rate_bpm >= 120.0 or data.heart_rate_bpm < 45.0)
            )
            or data.irregular_rhythm_flag
        )

        return AnalysisResult(
            profile_id=profile_id,
            profile_name=str(profile_meta["profile_name"]),
            profile_summary=str(profile_meta["profile_summary"]),
            stress_score=stress_score,
            sympathetic_pct=sympathetic_pct,
            parasympathetic_pct=parasympathetic_pct,
            risk_level=risk_level,
            radar_metrics=compute_radar_metrics(data),
            top_triggers=compute_top_triggers(data),
            show_professional_help=show_professional_help,
            disclaimer=NON_DIAGNOSTIC_DISCLAIMER,
        )

    def simulate(self, req: SimulateRequest) -> SimulateResponse:
        base_res = self.analyze(req.baseline)
        mod_res = self.analyze(req.modified)

        return SimulateResponse(
            baseline=SimulateBaselineSummary(
                stress_score=base_res.stress_score,
                risk_level=base_res.risk_level,
                profile_name=base_res.profile_name,
                sympathetic_pct=base_res.sympathetic_pct,
            ),
            modified=SimulateModifiedSummary(
                stress_score=mod_res.stress_score,
                risk_level=mod_res.risk_level,
                profile_name=mod_res.profile_name,
                sympathetic_pct=mod_res.sympathetic_pct,
                radar_metrics=mod_res.radar_metrics,
            ),
            delta_score=round(mod_res.stress_score - base_res.stress_score, 1),
            risk_changed=base_res.risk_level != mod_res.risk_level,
        )
