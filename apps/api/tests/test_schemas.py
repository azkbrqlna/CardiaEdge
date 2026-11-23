import pytest
from pydantic import ValidationError
from app.schemas import AnalysisInput, PrimaryPlatform


def test_valid_analysis_input():
    valid_data = {
        "daily_screen_time_hours": 8.0,
        "social_media_hours": 4.0,
        "sleep_hours": 7.0,
        "late_night_scrolling": 2,
        "fomo_score": 5,
        "stress_level": 4,
        "notifications_per_day": 80,
        "primary_platform": "Instagram",
    }
    model = AnalysisInput(**valid_data)
    assert model.daily_screen_time_hours == 8.0
    assert model.social_media_hours == 4.0
    assert model.primary_platform == PrimaryPlatform.INSTAGRAM


def test_invalid_social_media_hours_exceeds_screen_time():
    invalid_data = {
        "daily_screen_time_hours": 4.0,
        "social_media_hours": 6.0,  # Melanggar aturan social <= daily
        "sleep_hours": 7.0,
        "late_night_scrolling": 2,
        "fomo_score": 5,
        "stress_level": 4,
        "notifications_per_day": 80,
        "primary_platform": "TikTok",
    }
    with pytest.raises(ValidationError) as exc_info:
        AnalysisInput(**invalid_data)
    assert "Waktu penggunaan media sosial tidak boleh melebihi" in str(exc_info.value)


def test_out_of_range_inputs():
    invalid_data = {
        "daily_screen_time_hours": 20.0,  # Max 18
        "social_media_hours": 5.0,
        "sleep_hours": 7.0,
        "late_night_scrolling": 6,  # Max 5
        "fomo_score": 11,  # Max 10
        "stress_level": 4,
        "notifications_per_day": 80,
        "primary_platform": "TikTok",
    }
    with pytest.raises(ValidationError):
        AnalysisInput(**invalid_data)
