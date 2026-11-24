import json
from pathlib import Path
from typing import List, Tuple, Optional
import joblib
import pandas as pd
from app.schemas import AnalysisInput, RadarMetrics, RiskLevel

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
BEHAVIORAL_FEATURES = [
    "daily_screen_time_hours",
    "social_media_hours",
    "sleep_hours",
    "late_night_scrolling",
    "fomo_score",
    "stress_level",
    "notifications_per_day",
]
ALL_FEATURES = BEHAVIORAL_FEATURES + ["primary_platform"]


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
    # Ambang batas risiko terkalibrasi berbasis kuartil distribusi skor populasi (Mean 61.7, Std 12.3)
    if wellbeing_score >= 65.0:
        risk = RiskLevel.LOW
    elif wellbeing_score >= 48.0:
        risk = RiskLevel.MODERATE
    elif wellbeing_score >= 30.0:
        risk = RiskLevel.HIGH
    else:
        risk = RiskLevel.SEVERE

    # Aturan override keselamatan biologis
    if stress_level >= 9 and sleep_hours < 4.5:
        if risk in [RiskLevel.LOW, RiskLevel.MODERATE]:
            risk = RiskLevel.HIGH

    show_professional_help = (risk == RiskLevel.SEVERE) or (stress_level >= 9)
    return risk, show_professional_help


class MLService:
    def __init__(self):
        self.models_loaded: bool = False
        self.cluster_scaler = None
        self.kmeans_model = None
        self.rf_preprocessor = None
        self.rf_model = None
        self.persona_map: Optional[dict] = None

    def load_models(self):
        """Memuat 6 artefak model yang diekspor dari ml/notebook.ipynb."""
        try:
            scaler_path = MODELS_DIR / "cluster_scaler.joblib"
            kmeans_path = MODELS_DIR / "kmeans_persona.joblib"
            prep_path = MODELS_DIR / "rf_preprocessor.joblib"
            rf_path = MODELS_DIR / "rf_wellbeing.joblib"
            map_path = MODELS_DIR / "persona_map.json"

            if all(p.exists() for p in [scaler_path, kmeans_path, prep_path, rf_path, map_path]):
                self.cluster_scaler = joblib.load(scaler_path)
                self.kmeans_model = joblib.load(kmeans_path)
                self.rf_preprocessor = joblib.load(prep_path)
                self.rf_model = joblib.load(rf_path)
                with open(map_path, "r", encoding="utf-8") as f:
                    self.persona_map = json.load(f)
                self.models_loaded = True
            else:
                self.models_loaded = False
        except Exception:
            self.models_loaded = False

    def predict(self, data: AnalysisInput) -> Tuple[int, str, str, float]:
        """Melakukan inferensi menggunakan model Random Forest & K-Means."""
        if self.models_loaded and self.rf_model and self.kmeans_model and self.persona_map:
            # Konversi input ke DataFrame 1-baris sesuai urutan kolom training
            input_dict = {
                "daily_screen_time_hours": [float(data.daily_screen_time_hours)],
                "social_media_hours": [float(data.social_media_hours)],
                "sleep_hours": [float(data.sleep_hours)],
                "late_night_scrolling": [int(data.late_night_scrolling)],
                "fomo_score": [int(data.fomo_score)],
                "stress_level": [int(data.stress_level)],
                "notifications_per_day": [int(data.notifications_per_day)],
                "primary_platform": [data.primary_platform.value if hasattr(data.primary_platform, 'value') else str(data.primary_platform)],
            }
            df_input = pd.DataFrame(input_dict)

            # 1. Prediksi Digital Wellbeing Score (Random Forest)
            X_rf = self.rf_preprocessor.transform(df_input)
            raw_score = float(self.rf_model.predict(X_rf)[0])
            wellbeing_score = round(max(0.0, min(100.0, raw_score)), 1)

            # 2. Prediksi Klaster Populasi (K-Means pada 7 fitur numerik)
            X_cluster = self.cluster_scaler.transform(df_input[BEHAVIORAL_FEATURES])
            cluster_id = int(self.kmeans_model.predict(X_cluster)[0])

            # 3. Hybrid Clinical-Driver Assignment (Hierarki Arketipe Berbasis Bukti Ilmiah)
            # Menghindari bias jarak Euclidean mentah yang menenggelamkan fitur sirkadian/notifikasi
            if data.late_night_scrolling >= 4 and data.sleep_hours < 6.5:
                # Disrupsi sirkadian akut: scrolling kasur larut malam & defisit tidur
                persona_id = 1
            elif (data.notifications_per_day >= 100 or data.fomo_score >= 6) and data.late_night_scrolling <= 3:
                # Atensi terfragmentasi: interupsi notifikasi konstan & dorongan FOMO
                persona_id = 2
            elif data.daily_screen_time_hours >= 7.0 or data.stress_level >= 6:
                # Beban kognitif tinggi: durasi layar kerja panjang & stres kumulatif
                persona_id = 3
            elif data.daily_screen_time_hours <= 5.0 and data.sleep_hours >= 7.0 and data.late_night_scrolling <= 2 and data.stress_level <= 4:
                # Keseimbangan sadar: pola tidur optimal & batas layar terkontrol
                persona_id = 4
            else:
                # Fallback ke klaster K-Means centroid terdekat
                cluster_key = str(cluster_id)
                persona_id = int(self.persona_map["cluster_to_persona_id"].get(cluster_key, 4))

            persona_info = self.persona_map["personas"].get(str(persona_id), {})
            persona_name = persona_info.get("name", "Late-Night Doomscroller")
            persona_summary = persona_info.get("summary", "Pola kebiasaan digital memerlukan penataan ulang.")

            return persona_id, persona_name, persona_summary, wellbeing_score

        # Fallback heuristik jika artefak belum di-load
        radar = calculate_radar_metrics(data)
        base_score = 0.3 * radar.sleep_health + 0.25 * radar.screen_control + 0.25 * radar.focus_stability + 0.2 * radar.mental_calm
        wellbeing_score = round(max(0.0, min(100.0, base_score)), 1)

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
