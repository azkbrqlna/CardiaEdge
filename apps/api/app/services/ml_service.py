from typing import List, Tuple
from app.schemas import AnalysisInput, RadarMetrics, RiskLevel


def calculate_radar_metrics(data: AnalysisInput) -> RadarMetrics:
    # 1. sleep_health: 100 jika 7 <= sleep <= 9; selain itu max(0, 100 - 25 * jarak_ke_rentang_7_9)
    if 7.0 <= data.sleep_hours <= 9.0:
        sleep_health = 100
    elif data.sleep_hours < 7.0:
        dist = 7.0 - data.sleep_hours
        sleep_health = max(0, int(100 - 25 * dist))
    else:
        dist = data.sleep_hours - 9.0
        sleep_health = max(0, int(100 - 25 * dist))

    # 2. screen_control: 100 * (1 - min(1, 0.6 * daily / 14 + 0.4 * social / 10))
    sc_val = 0.6 * (data.daily_screen_time_hours / 14.0) + 0.4 * (data.social_media_hours / 10.0)
    screen_control = int(100 * max(0.0, 1.0 - min(1.0, sc_val)))

    # 3. focus_stability: 100 * (1 - min(1, 0.5 * notif / 200 + 0.5 * fomo / 10))
    fs_val = 0.5 * (data.notifications_per_day / 200.0) + 0.5 * (data.fomo_score / 10.0)
    focus_stability = int(100 * max(0.0, 1.0 - min(1.0, fs_val)))

    # 4. mental_calm: 100 * (1 - (0.6 * (stress - 1) / 9 + 0.4 * late_night / 5))
    mc_val = 0.6 * ((data.stress_level - 1.0) / 9.0) + 0.4 * (data.late_night_scrolling / 5.0)
    mental_calm = int(100 * max(0.0, 1.0 - min(1.0, mc_val)))

    return RadarMetrics(
        sleep_health=sleep_health,
        screen_control=screen_control,
        focus_stability=focus_stability,
        mental_calm=mental_calm,
    )


def calculate_top_triggers(data: AnalysisInput) -> List[str]:
    triggers = []
    if data.late_night_scrolling >= 4:
        triggers.append("Sering scrolling larut malam")
    if data.sleep_hours < 7.0:
        triggers.append("Jam tidur di bawah rekomendasi 7 jam")
    if data.daily_screen_time_hours >= 8.0:
        triggers.append("Durasi layar harian sangat tinggi")
    if data.social_media_hours >= 4.0:
        triggers.append("Waktu media sosial melebihi 4 jam")
    if data.notifications_per_day >= 120:
        triggers.append("Notifikasi sangat sering mengganggu")
    if data.fomo_score >= 7:
        triggers.append("FOMO tinggi mendorong cek ponsel berulang")
    if data.stress_level >= 7:
        triggers.append("Tingkat stres tinggi")

    if not triggers:
        triggers.append("Kebiasaan digitalmu relatif seimbang")

    return triggers[:3]


def determine_risk_level(wellbeing_score: float, stress_level: int, sleep_hours: float) -> Tuple[RiskLevel, bool]:
    # Dari skor wellbeing
    if wellbeing_score >= 75.0:
        risk = RiskLevel.LOW
    elif wellbeing_score >= 55.0:
        risk = RiskLevel.MODERATE
    elif wellbeing_score >= 35.0:
        risk = RiskLevel.HIGH
    else:
        risk = RiskLevel.SEVERE

    # Aturan override keselamatan
    if stress_level >= 9 and sleep_hours < 4.5:
        if risk in [RiskLevel.LOW, RiskLevel.MODERATE]:
            risk = RiskLevel.HIGH

    show_professional_help = (risk == RiskLevel.SEVERE) or (stress_level >= 9)
    return risk, show_professional_help


class MLService:
    def __init__(self):
        self.models_loaded = False

    def load_models(self):
        # Saat training selesai, artefak .joblib di-load di sini
        self.models_loaded = True

    def predict(self, data: AnalysisInput) -> Tuple[int, str, str, float]:
        # Logika inferensi deterministik awal (akan terhubung dengan .joblib setelah Step 1)
        # Menentukan persona & estimasi wellbeing_score berbasis bobot indikator
        radar = calculate_radar_metrics(data)
        base_score = 0.3 * radar.sleep_health + 0.25 * radar.screen_control + 0.25 * radar.focus_stability + 0.2 * radar.mental_calm
        wellbeing_score = round(max(0.0, min(100.0, base_score)), 1)

        # Persona mapping
        if data.late_night_scrolling >= 3 and data.sleep_hours < 6.5:
            persona_id = 1
            persona_name = "Late-Night Doomscroller"
            persona_summary = "Kebiasaan scrolling larut malam mengurangi durasi tidur dan meningkatkan kelelahan mental."
        elif data.notifications_per_day >= 100 or data.fomo_score >= 7:
            persona_id = 2
            persona_name = "Notification Chaser"
            persona_summary = "Kerap terdistraksi notifikasi yang memicu FOMO dan dorongan konstan untuk mengecek gawai."
        elif data.daily_screen_time_hours >= 7.5 or data.stress_level >= 7:
            persona_id = 3
            persona_name = "Digital Overwhelmed"
            persona_summary = "Kelebihan beban waktu layar dan stres memicu kejenuhan digital (digital fatigue)."
        else:
            persona_id = 4
            persona_name = "Mindful Navigator"
            persona_summary = "Memiliki kesadaran dan kontrol yang sehat atas waktu serta pola penggunaan perangkat digital."

        return persona_id, persona_name, persona_summary, wellbeing_score


ml_service = MLService()
