import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["models_loaded"] is True
    assert data["model_version"] == "2026-12-01"


def test_analyze_endpoint_valid(client):
    payload = {
        "daily_screen_time_hours": 9.5,
        "social_media_hours": 6.0,
        "sleep_hours": 4.5,
        "late_night_scrolling": 5,
        "fomo_score": 9,
        "stress_level": 8,
        "notifications_per_day": 180,
        "primary_platform": "TikTok",
    }
    response = client.post("/api/v1/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["persona_name"] == "Late-Night Doomscroller"
    assert data["risk_level"] == "Severe"
    assert "radar_metrics" in data
    assert len(data["top_triggers"]) > 0
    assert data["show_professional_help"] is True


def test_analyze_endpoint_validation_error(client):
    # social_media_hours > daily_screen_time_hours
    payload = {
        "daily_screen_time_hours": 3.0,
        "social_media_hours": 5.0,
        "sleep_hours": 7.0,
        "late_night_scrolling": 1,
        "fomo_score": 3,
        "stress_level": 3,
        "notifications_per_day": 50,
        "primary_platform": "Instagram",
    }
    response = client.post("/api/v1/analyze", json=payload)
    assert response.status_code == 422
    data = response.json()
    assert data["error"]["code"] == "VALIDATION_ERROR"


def test_simulate_endpoint(client):
    baseline = {
        "daily_screen_time_hours": 9.5,
        "social_media_hours": 6.0,
        "sleep_hours": 4.5,
        "late_night_scrolling": 5,
        "fomo_score": 9,
        "stress_level": 8,
        "notifications_per_day": 180,
        "primary_platform": "TikTok",
    }
    modified = dict(baseline)
    modified.update({
        "daily_screen_time_hours": 5.0,
        "social_media_hours": 2.0,
        "sleep_hours": 7.5,
        "late_night_scrolling": 1,
    })

    payload = {"baseline": baseline, "modified": modified}
    response = client.post("/api/v1/simulate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["delta_score"] > 0
    assert data["modified"]["wellbeing_score"] > data["baseline"]["wellbeing_score"]


def test_generate_plan_endpoint(client):
    payload = {
        "input": {
            "daily_screen_time_hours": 9.5,
            "social_media_hours": 6.0,
            "sleep_hours": 4.5,
            "late_night_scrolling": 5,
            "fomo_score": 9,
            "stress_level": 8,
            "notifications_per_day": 180,
            "primary_platform": "TikTok",
        },
        "analysis": {
            "persona_name": "Late-Night Doomscroller",
            "wellbeing_score": 26.8,
            "risk_level": "Severe",
            "top_triggers": ["Sering scrolling larut malam"],
        },
    }
    response = client.post("/api/v1/generate-plan", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["source"] in ["gemini", "fallback"]
    assert len(data["plan"]) == 7
    days = [m["day"] for m in data["plan"]]
    assert sorted(days) == [1, 2, 3, 4, 5, 6, 7]
