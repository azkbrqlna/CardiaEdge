from __future__ import annotations

import pytest

from app.schemas import ScanMetricsInput
from app.services.ml_service import (
    AutonomicMLService,
    compute_autonomic_balance,
    compute_risk_level,
)

DEMO_PRESETS = {
    "Mahasiswa Begadang (Fight-or-Flight)": {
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
    "Pekerja Tertekan Deadline": {
        "heart_rate_bpm": 82.0,
        "rmssd_ms": 31.0,
        "sdnn_ms": 42.0,
        "pnn50_pct": 12.0,
        "lf_hf_ratio": 2.1,
        "signal_quality": 93,
        "irregular_rhythm_flag": False,
        "sleep_hours": 6.0,
        "caffeine_cups": 2,
        "activity_context": "Kerja/Belajar",
    },
    "Kondisi Rileks (Rest-and-Digest)": {
        "heart_rate_bpm": 64.0,
        "rmssd_ms": 58.0,
        "sdnn_ms": 72.0,
        "pnn50_pct": 34.0,
        "lf_hf_ratio": 0.8,
        "signal_quality": 96,
        "irregular_rhythm_flag": False,
        "sleep_hours": 8.0,
        "caffeine_cups": 0,
        "activity_context": "Istirahat",
    },
}


def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["models_loaded"] is True
    assert body["model_version"] != "unavailable"
    assert isinstance(body["llm_configured"], bool)


@pytest.mark.parametrize(
    "field,bad_value",
    [
        ("heart_rate_bpm", 35),
        ("heart_rate_bpm", 185),
        ("rmssd_ms", 2),
        ("rmssd_ms", 160),
        ("sdnn_ms", 5),
        ("sdnn_ms", 200),
        ("pnn50_pct", -1),
        ("pnn50_pct", 85),
        ("lf_hf_ratio", 0.1),
        ("lf_hf_ratio", 9.0),
        ("signal_quality", 101),
        ("sleep_hours", 1.5),
        ("sleep_hours", 13),
        ("caffeine_cups", 9),
        ("activity_context", "Tidur Siang"),
    ],
)
def test_analyze_rejects_out_of_range_inputs(client, field, bad_value):
    payload = dict(DEMO_PRESETS["Kondisi Rileks (Rest-and-Digest)"])
    payload[field] = bad_value
    res = client.post("/api/v1/analyze", json=payload)
    assert res.status_code == 422
    body = res.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert isinstance(body["error"]["message"], str) and len(body["error"]["message"]) > 0


def test_analyze_demo_presets_and_determinism(client):
    res_begadang = client.post("/api/v1/analyze", json=DEMO_PRESETS["Mahasiswa Begadang (Fight-or-Flight)"])
    assert res_begadang.status_code == 200
    b = res_begadang.json()
    assert b["profile_name"] == "Fight-or-Flight Overload"
    assert b["risk_level"] in ("High", "Severe")
    assert b["sympathetic_pct"] + b["parasympathetic_pct"] == 100
    assert 0 <= b["stress_score"] <= 100

    res_begadang_2 = client.post("/api/v1/analyze", json=DEMO_PRESETS["Mahasiswa Begadang (Fight-or-Flight)"])
    assert res_begadang_2.json() == b

    res_pekerja = client.post("/api/v1/analyze", json=DEMO_PRESETS["Pekerja Tertekan Deadline"])
    assert res_pekerja.status_code == 200
    p = res_pekerja.json()
    assert p["profile_name"] == "Stimulated & Tense"
    assert p["risk_level"] == "Moderate"
    assert p["sympathetic_pct"] + p["parasympathetic_pct"] == 100

    res_rileks = client.post("/api/v1/analyze", json=DEMO_PRESETS["Kondisi Rileks (Rest-and-Digest)"])
    assert res_rileks.status_code == 200
    r = res_rileks.json()
    assert r["profile_name"] == "Rest-and-Digest Balanced"
    assert r["risk_level"] == "Low"
    assert r["show_professional_help"] is False
    assert r["sympathetic_pct"] + r["parasympathetic_pct"] == 100


def test_autonomic_balance_sums_to_100():
    for lf_hf in (0.2, 0.8, 2.1, 4.5, 8.0):
        for rmssd in (8.0, 25.0, 60.0, 120.0):
            sym, para = compute_autonomic_balance(lf_hf, rmssd)
            assert 15 <= sym <= 85
            assert sym + para == 100


def test_risk_level_safety_overrides_and_post_exercise():
    exercise_input = ScanMetricsInput(
        heart_rate_bpm=142,
        rmssd_ms=25,
        sdnn_ms=45,
        pnn50_pct=10,
        lf_hf_ratio=2.2,
        signal_quality=85,
        irregular_rhythm_flag=False,
        sleep_hours=7.5,
        caffeine_cups=0,
        activity_context="Pasca Olahraga",
    )
    # Even if raw score >= 80, Pasca Olahraga must never escalate to Severe
    assert compute_risk_level(88.0, exercise_input) == "High"

    resting_tachy = ScanMetricsInput(
        heart_rate_bpm=118,
        rmssd_ms=35,
        sdnn_ms=48,
        pnn50_pct=15,
        lf_hf_ratio=1.5,
        signal_quality=90,
        irregular_rhythm_flag=False,
        sleep_hours=7.5,
        caffeine_cups=0,
        activity_context="Istirahat",
    )
    assert compute_risk_level(40.0, resting_tachy) == "High"

    depleted = resting_tachy.model_copy(update={"heart_rate_bpm": 82, "rmssd_ms": 12, "sleep_hours": 4.0})
    assert compute_risk_level(25.0, depleted) == "High"


def test_irregular_rhythm_and_extreme_hr_trigger_professional_help(client):
    payload = dict(DEMO_PRESETS["Kondisi Rileks (Rest-and-Digest)"])
    payload["irregular_rhythm_flag"] = True
    res = client.post("/api/v1/analyze", json=payload)
    assert res.status_code == 200
    assert res.json()["show_professional_help"] is True

    # Post-exercise HR=136 should NOT force show_professional_help when score is low/moderate
    post_ex = {
        "heart_rate_bpm": 136,
        "rmssd_ms": 34,
        "sdnn_ms": 52,
        "pnn50_pct": 14,
        "lf_hf_ratio": 1.9,
        "signal_quality": 90,
        "irregular_rhythm_flag": False,
        "sleep_hours": 7.5,
        "caffeine_cups": 0,
        "activity_context": "Pasca Olahraga",
    }
    res_ex = client.post("/api/v1/analyze", json=post_ex)
    assert res_ex.status_code == 200
    body_ex = res_ex.json()
    assert body_ex["risk_level"] != "Severe"
    assert body_ex["show_professional_help"] is False
    assert any("pasca olahraga" in t.lower() for t in body_ex["top_triggers"])


def test_simulate_monotonicity(client):
    baseline = DEMO_PRESETS["Mahasiswa Begadang (Fight-or-Flight)"]
    modified = {
        **baseline,
        "heart_rate_bpm": 74.0,
        "rmssd_ms": 48.0,
        "sdnn_ms": 62.0,
        "pnn50_pct": 24.0,
        "lf_hf_ratio": 1.1,
        "sleep_hours": 8.0,
        "caffeine_cups": 0,
        "activity_context": "Istirahat",
    }
    res = client.post("/api/v1/simulate", json={"baseline": baseline, "modified": modified})
    assert res.status_code == 200
    body = res.json()
    assert body["delta_score"] < 0
    assert body["modified"]["stress_score"] < body["baseline"]["stress_score"]
    assert body["risk_changed"] is True
    assert set(body["modified"]["radar_metrics"].keys()) == {
        "vagal_tone",
        "autonomic_balance",
        "cardiac_calm",
        "recovery_readiness",
    }


def test_model_not_ready_returns_503(client):
    original = client.app.state.ml_service
    client.app.state.ml_service = None
    try:
        res = client.post("/api/v1/analyze", json=DEMO_PRESETS["Kondisi Rileks (Rest-and-Digest)"])
        assert res.status_code == 503
        assert res.json()["error"]["code"] == "MODEL_NOT_READY"
    finally:
        client.app.state.ml_service = original


def test_rate_limiter_uses_first_x_forwarded_for(client):
    client.app.state.plan_limiter.rate_limit = 2
    payload = {
        "input": DEMO_PRESETS["Kondisi Rileks (Rest-and-Digest)"],
        "analysis": {
            "profile_name": "Rest-and-Digest Balanced",
            "stress_score": 15.0,
            "sympathetic_pct": 30,
            "risk_level": "Low",
            "top_triggers": ["Keseimbangan saraf otonommu tergolong stabil"],
        },
    }
    original_coach = client.app.state.coach_service
    from app.services.llm_service import RecoveryCoachService

    client.app.state.coach_service = RecoveryCoachService(api_key="")
    try:
        headers_a = {"X-Forwarded-For": "198.51.100.10, 10.0.0.1"}
        assert client.post("/api/v1/generate-plan", json=payload, headers=headers_a).status_code == 200
        assert client.post("/api/v1/generate-plan", json=payload, headers=headers_a).status_code == 200
        blocked = client.post("/api/v1/generate-plan", json=payload, headers=headers_a)
        assert blocked.status_code == 429
        assert blocked.json()["error"]["code"] == "RATE_LIMITED"

        # Different client IP is unaffected
        headers_b = {"X-Forwarded-For": "198.51.100.20, 10.0.0.1"}
        assert client.post("/api/v1/generate-plan", json=payload, headers=headers_b).status_code == 200
    finally:
        client.app.state.coach_service = original_coach
        client.app.state.plan_limiter.rate_limit = 10


def test_ml_service_direct_load():
    service = AutonomicMLService()
    res = service.analyze(ScanMetricsInput(**DEMO_PRESETS["Kondisi Rileks (Rest-and-Digest)"]))
    assert res.profile_name == "Rest-and-Digest Balanced"
