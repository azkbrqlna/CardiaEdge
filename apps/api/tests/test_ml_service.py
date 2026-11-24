import pytest
from app.schemas import AnalysisInput, PrimaryPlatform, RiskLevel
from app.services.ml_service import (
    calculate_radar_metrics,
    calculate_top_triggers,
    determine_risk_level,
    ml_service,
)


def setup_module():
    ml_service.load_models()


def test_models_loaded():
    assert ml_service.models_loaded is True
    assert ml_service.rf_model is not None
    assert ml_service.kmeans_model is not None
    assert ml_service.persona_map is not None


def test_predict_output_range():
    input_data = AnalysisInput(
        daily_screen_time_hours=7.0,
        social_media_hours=4.0,
        sleep_hours=6.5,
        late_night_scrolling=3,
        fomo_score=6,
        stress_level=5,
        notifications_per_day=90,
        primary_platform=PrimaryPlatform.INSTAGRAM,
    )
    persona_id, name, summary, score = ml_service.predict(input_data)
    assert 1 <= persona_id <= 4
    assert isinstance(name, str) and len(name) > 0
    assert isinstance(summary, str) and len(summary) > 0
    assert 0.0 <= score <= 100.0


def test_radar_metrics_bounds():
    input_data = AnalysisInput(
        daily_screen_time_hours=12.0,
        social_media_hours=8.0,
        sleep_hours=4.0,
        late_night_scrolling=5,
        fomo_score=9,
        stress_level=8,
        notifications_per_day=200,
        primary_platform=PrimaryPlatform.TIKTOK,
    )
    radar = calculate_radar_metrics(input_data)
    for val in [radar.sleep_health, radar.screen_control, radar.focus_stability, radar.mental_calm]:
        assert 0 <= val <= 100


def test_safety_override_high_stress_low_sleep():
    # Stress 9 & Sleep 4.0 harus memicu risk HIGH/SEVERE dan show_professional_help=True
    risk, help_flag = determine_risk_level(wellbeing_score=78.0, stress_level=9, sleep_hours=4.0)
    assert risk in [RiskLevel.HIGH, RiskLevel.SEVERE]
    assert help_flag is True


def test_monotonicity_improvement():
    bad_habit = AnalysisInput(
        daily_screen_time_hours=10.0,
        social_media_hours=7.0,
        sleep_hours=4.5,
        late_night_scrolling=5,
        fomo_score=8,
        stress_level=8,
        notifications_per_day=180,
        primary_platform=PrimaryPlatform.TIKTOK,
    )
    improved_habit = AnalysisInput(
        daily_screen_time_hours=5.0,
        social_media_hours=2.0,
        sleep_hours=7.5,
        late_night_scrolling=1,
        fomo_score=3,
        stress_level=3,
        notifications_per_day=50,
        primary_platform=PrimaryPlatform.TIKTOK,
    )
    _, _, _, score_bad = ml_service.predict(bad_habit)
    _, _, _, score_good = ml_service.predict(improved_habit)
    assert score_good > score_bad, f"Score did not improve: {score_good} <= {score_bad}"


def test_three_demo_presets_consistency():
    # 1. Preset Mahasiswa Begadang -> Harus Late-Night Doomscroller (Risk High/Severe)
    student_preset = AnalysisInput(
        daily_screen_time_hours=9.5,
        social_media_hours=5.5,
        sleep_hours=5.0,
        late_night_scrolling=5,
        fomo_score=8,
        stress_level=7,
        notifications_per_day=140,
        primary_platform=PrimaryPlatform.TIKTOK,
    )
    p1_id, p1_name, _, p1_score = ml_service.predict(student_preset)
    p1_risk, _ = determine_risk_level(p1_score, student_preset.stress_level, student_preset.sleep_hours)
    assert p1_id == 1
    assert p1_name == "Late-Night Doomscroller"
    assert p1_risk in [RiskLevel.HIGH, RiskLevel.SEVERE]

    # 2. Preset Pekerja Sibuk -> Harus Notification Chaser (Risk Moderate)
    worker_preset = AnalysisInput(
        daily_screen_time_hours=6.5,
        social_media_hours=3.0,
        sleep_hours=6.5,
        late_night_scrolling=2,
        fomo_score=6,
        stress_level=5,
        notifications_per_day=130,
        primary_platform=PrimaryPlatform.INSTAGRAM,
    )
    p2_id, p2_name, _, p2_score = ml_service.predict(worker_preset)
    p2_risk, _ = determine_risk_level(p2_score, worker_preset.stress_level, worker_preset.sleep_hours)
    assert p2_id == 2
    assert p2_name == "Notification Chaser"
    assert p2_risk == RiskLevel.MODERATE

    # 3. Preset Pengguna Seimbang -> Harus Mindful Navigator (Risk Low)
    mindful_preset = AnalysisInput(
        daily_screen_time_hours=3.5,
        social_media_hours=1.5,
        sleep_hours=7.5,
        late_night_scrolling=1,
        fomo_score=2,
        stress_level=2,
        notifications_per_day=40,
        primary_platform=PrimaryPlatform.YOUTUBE,
    )
    p4_id, p4_name, _, p4_score = ml_service.predict(mindful_preset)
    p4_risk, _ = determine_risk_level(p4_score, mindful_preset.stress_level, mindful_preset.sleep_hours)
    assert p4_id == 4
    assert p4_name == "Mindful Navigator"
    assert p4_risk == RiskLevel.LOW
