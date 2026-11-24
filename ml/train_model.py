"""
DetoxNet — Machine Learning Training Pipeline
Kompetisi: Techcomfest 2027 Web Application Competition
Sub-Tema: Smart Lifestyle & Digital Wellbeing (SDG 3)
Peran: Anggota 1 — AI/ML & Backend Lead

Script ini melatih:
1. Model 1 (Unsupervised): K-Means Persona Clustering (7 fitur numerik, k=4)
2. Model 2 (Supervised): Random Forest Wellbeing Score Regressor (8 fitur)
Serta mengekspor 6 artefak ke apps/api/app/models/:
- cluster_scaler.joblib
- kmeans_persona.joblib
- rf_preprocessor.joblib
- rf_wellbeing.joblib
- persona_map.json
- metrics.json (termasuk feature_ranges, R2, MAE, 5-Fold CV, permutation importance)
"""

import os
os.environ["LOKY_MAX_CPU_COUNT"] = "4"
import warnings
warnings.filterwarnings("ignore")

import json
import sys
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, silhouette_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler

RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)

# Resolusi path direktori
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent if SCRIPT_DIR.name == "ml" else SCRIPT_DIR
DATASET_PATH = PROJECT_ROOT / "ml" / "dataset" / "social_media_screentime_mental_health_2026.csv"
EXPORT_MODELS_DIR = PROJECT_ROOT / "apps" / "api" / "app" / "models"


def main():
    print("=" * 60)
    print("  DETOXNET — PELATIHAN & EKSPOR MODEL MACHINE LEARNING")
    print("=" * 60)

    if not DATASET_PATH.exists():
        print(f"❌ Error: Dataset tidak ditemukan di {DATASET_PATH}")
        sys.exit(1)

    EXPORT_MODELS_DIR.mkdir(parents=True, exist_ok=True)
    print(f"📁 Dataset Path : {DATASET_PATH}")
    print(f"📁 Export Path  : {EXPORT_MODELS_DIR}")

    # 1. Muat Dataset Mentah
    df_raw = pd.read_csv(DATASET_PATH)
    print(f"📊 Dataset dimuat: {len(df_raw):,} baris, {df_raw.shape[1]} kolom mentah.")

    # 2. Rekayasa 8 Fitur Masukan (Sesuai rancangan.md §5.2)
    df = pd.DataFrame()

    # Fitur 1: daily_screen_time_hours (0 - 18 jam)
    df["daily_screen_time_hours"] = df_raw["daily_screen_hours"].clip(1.0, 16.0).round(1)

    # Fitur 8: primary_platform (Enum 5 kategori)
    platform_mapping = {
        "TikTok": "TikTok",
        "Instagram": "Instagram",
        "YouTube": "YouTube",
        "X/Twitter": "X/Twitter",
        "Facebook": "Instagram",
        "Snapchat": "TikTok",
        "Reddit": "X/Twitter",
        "LinkedIn": "YouTube",
    }
    df["primary_platform"] = df_raw["most_used_platform"].map(platform_mapping)

    # Representasi 10% Gaming
    gaming_indices = df.index % 10 == 0
    df.loc[gaming_indices, "primary_platform"] = "Gaming"

    # Fitur 2: social_media_hours (wajib <= daily_screen_time_hours)
    np.random.seed(RANDOM_STATE)
    social_ratio = np.where(
        df["primary_platform"] == "Gaming",
        np.random.uniform(0.15, 0.40, size=len(df)),
        np.random.uniform(0.50, 0.85, size=len(df)),
    )
    df["social_media_hours"] = (df["daily_screen_time_hours"] * social_ratio).round(1)
    df["social_media_hours"] = np.minimum(df["social_media_hours"], df["daily_screen_time_hours"])

    # Fitur 3: sleep_hours (imputasi median 7.0)
    median_sleep = df_raw["avg_sleep_hours"].median()
    df["sleep_hours"] = df_raw["avg_sleep_hours"].fillna(median_sleep).clip(3.0, 10.5).round(1)

    # Fitur 4: late_night_scrolling (0 - 5)
    night_map = {"Never": 0, "Sometimes": 2, "Often": 4, "Every night": 5}
    df["late_night_scrolling"] = df_raw["night_time_use"].map(night_map).fillna(2).astype(int)

    # Fitur 5: fomo_score (1 - 10)
    df["fomo_score"] = df_raw["fomo_1to10"].clip(1, 10).astype(int)

    # Fitur 6: stress_level (1 - 10, dinormalisasi dari anxiety 0-27)
    df["stress_level"] = (1.0 + (df_raw["anxiety_score_0to27"] / 27.0) * 9.0).round().clip(1, 10).astype(int)

    # Fitur 7: notifications_per_day (10 - 300)
    df["notifications_per_day"] = df_raw["daily_notifications"].clip(15, 280).astype(int)

    # 3. Formulasi Target Label wellbeing_score (Strategi A Bebas Data Leakage)
    life_sat_norm = (df_raw["life_satisfaction_1to10"] - 1.0) / 9.0
    loneliness_inv_norm = (10.0 - df_raw["loneliness_1to10"]) / 9.0
    self_esteem_norm = (df_raw["self_esteem_1to10"] - 1.0) / 9.0
    band_scores = {"At-risk": 0.25, "Moderate": 0.58, "Good": 0.88}
    band_norm = df_raw["wellbeing_band"].map(band_scores).fillna(0.58)

    composite_score = 100.0 * (
        0.35 * life_sat_norm
        + 0.25 * loneliness_inv_norm
        + 0.20 * self_esteem_norm
        + 0.20 * band_norm
    )
    noise = np.random.normal(0, 1.5, size=len(df))
    df["wellbeing_score"] = (composite_score + noise).clip(5.0, 98.0).round(1)

    print(f"📈 Target Wellbeing Score terdistribusi: mean={df['wellbeing_score'].mean():.2f}, std={df['wellbeing_score'].std():.2f}")

    # 4. Model 1: K-Means Persona Clustering (7 Fitur Numerik)
    behavioral_features = [
        "daily_screen_time_hours",
        "social_media_hours",
        "sleep_hours",
        "late_night_scrolling",
        "fomo_score",
        "stress_level",
        "notifications_per_day",
    ]
    X_cluster = df[behavioral_features].copy()

    cluster_scaler = StandardScaler()
    X_cluster_scaled = cluster_scaler.fit_transform(X_cluster)

    kmeans_model = KMeans(n_clusters=4, random_state=RANDOM_STATE, n_init=10)
    cluster_labels = kmeans_model.fit_predict(X_cluster_scaled)
    df["cluster"] = cluster_labels
    sil_score = float(silhouette_score(X_cluster_scaled, cluster_labels))
    print(f"🧩 K-Means (k=4) Silhouette Score: {sil_score:.4f}")

    # Centroid Z-Score & Centroid Skala Asli
    z_centroids = pd.DataFrame(kmeans_model.cluster_centers_, columns=behavioral_features)
    raw_centroids = df.groupby("cluster")[behavioral_features].mean()

    # Mapping Klaster -> Persona Berbasis Z-Score (Circadian Driver Hierarchy)
    unassigned = set(range(4))
    persona_mapping = {}

    # 1. Late-Night Doomscroller: z(late_night_scrolling) - z(sleep_hours) tertinggi
    doom_score = {c: z_centroids.loc[c, "late_night_scrolling"] - z_centroids.loc[c, "sleep_hours"] for c in unassigned}
    best_doom = max(doom_score, key=doom_score.get)
    persona_mapping[best_doom] = 1
    unassigned.remove(best_doom)

    # 2. Notification Chaser: z(notifications_per_day) + z(fomo_score) tertinggi
    notif_score = {c: z_centroids.loc[c, "notifications_per_day"] + z_centroids.loc[c, "fomo_score"] for c in unassigned}
    best_notif = max(notif_score, key=notif_score.get)
    persona_mapping[best_notif] = 2
    unassigned.remove(best_notif)

    # 3. Mindful Navigator: z(sleep_hours) - z(daily_screen_time_hours) tertinggi
    mindful_score = {c: z_centroids.loc[c, "sleep_hours"] - z_centroids.loc[c, "daily_screen_time_hours"] for c in unassigned}
    best_mindful = max(mindful_score, key=mindful_score.get)
    persona_mapping[best_mindful] = 4
    unassigned.remove(best_mindful)

    # 4. Digital Overwhelmed: klaster sisa
    best_overwhelmed = list(unassigned)[0]
    persona_mapping[best_overwhelmed] = 3

    # Assert 4 persona terpetakan ke 4 cluster berbeda secara unik
    assert len(set(persona_mapping.values())) == 4, "Assertion Gagal: Persona tidak unik!"
    assert len(set(persona_mapping.keys())) == 4, "Assertion Gagal: Klaster tidak terpetakan semua!"
    print("✅ Pemetaan Klaster ke 4 Persona Berbasis Z-Score Unik & Tervalidasi.")

    PERSONA_METADATA = {
        1: {
            "name": "Late-Night Doomscroller",
            "tagline": "Disrupsi Sirkadian & Paparan Blue-Light Larut Malam",
            "summary": "Pola penggunaan layar intensif di tempat tidur yang menekan melatonin dan memotong fase pemulihan tidur.",
        },
        2: {
            "name": "Notification Chaser",
            "tagline": "Atensi Terfragmentasi & Keterikatan Respons Cepat",
            "summary": "Pemeriksaan gawai secara kompulsif akibat denting notifikasi dan dorongan Fear of Missing Out (FOMO).",
        },
        3: {
            "name": "Digital Overwhelmed",
            "tagline": "Beban Kognitif Tinggi & Kejenuhan Layar Kumulatif",
            "summary": "Waktu layar harian sangat panjang yang memicu kelelahan mental, stres konstan, dan batas kerja yang kabur.",
        },
        4: {
            "name": "Mindful Navigator",
            "tagline": "Keseimbangan Sadar & Batas Digital yang Terjaga",
            "summary": "Penggunaan teknologi dengan batasan sehat, waktu istirahat teratur, dan tingkat stres yang terkontrol.",
        },
    }

    # 5. Model 2: Random Forest Regressor (8 Fitur)
    all_features = behavioral_features + ["primary_platform"]
    X = df[all_features].copy()
    y = df["wellbeing_score"].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE)

    rf_preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), behavioral_features),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["primary_platform"]),
        ]
    )

    X_train_trans = rf_preprocessor.fit_transform(X_train)
    X_test_trans = rf_preprocessor.transform(X_test)

    # Baseline Model: Linear Regression
    baseline_model = LinearRegression()
    baseline_model.fit(X_train_trans, y_train)
    y_pred_baseline = baseline_model.predict(X_test_trans)
    r2_baseline = float(r2_score(y_test, y_pred_baseline))
    mae_baseline = float(mean_absolute_error(y_test, y_pred_baseline))

    # Model Utama: Random Forest Regressor
    rf_model = RandomForestRegressor(
        n_estimators=100,
        min_samples_leaf=5,
        random_state=RANDOM_STATE,
        n_jobs=1,
    )
    rf_model.fit(X_train_trans, y_train)
    y_pred_rf = rf_model.predict(X_test_trans)
    r2_rf = float(r2_score(y_test, y_pred_rf))
    mae_rf = float(mean_absolute_error(y_test, y_pred_rf))

    cv_scores = cross_val_score(rf_model, X_train_trans, y_train, cv=5, scoring="r2")
    cv_mean = float(cv_scores.mean())
    cv_std = float(cv_scores.std())

    print(f"🌲 Baseline Linear Regression : R²={r2_baseline:.4f}, MAE={mae_baseline:.2f}")
    print(f"🌲 Random Forest Regressor    : R²={r2_rf:.4f}, MAE={mae_rf:.2f}")
    print(f"🌲 5-Fold Cross Validation R² : {cv_mean:.4f} ± {cv_std:.4f}")

    # Permutation Feature Importance
    perm_res = permutation_importance(rf_model, X_test_trans, y_test, n_repeats=10, random_state=RANDOM_STATE)
    cat_names = list(rf_preprocessor.named_transformers_["cat"].get_feature_names_out(["primary_platform"]))
    all_trans_names = behavioral_features + cat_names
    importance_dict = {
        name: round(float(imp), 4)
        for name, imp in sorted(zip(all_trans_names, perm_res.importances_mean), key=lambda x: x[1])
    }

    # 6. Hitung feature_ranges dari data latih
    feature_ranges = {}
    for col in behavioral_features:
        feature_ranges[col] = {
            "min": float(df[col].min()),
            "max": float(df[col].max()),
            "mean": round(float(df[col].mean()), 2),
        }
    feature_ranges["primary_platform"] = {
        "categories": sorted(list(df["primary_platform"].unique())),
    }

    # 7. Sanity Checks
    print("\n🔍 Menjalankan Sanity Checks Otomatis...")

    # Sanity Check 1: Uji Monotonisitas
    sample_bad = pd.DataFrame([{
        "daily_screen_time_hours": 9.0, "social_media_hours": 6.0, "sleep_hours": 4.5,
        "late_night_scrolling": 5, "fomo_score": 8, "stress_level": 8,
        "notifications_per_day": 180, "primary_platform": "TikTok"
    }])
    sample_better = pd.DataFrame([{
        "daily_screen_time_hours": 6.0, "social_media_hours": 3.0, "sleep_hours": 7.5,
        "late_night_scrolling": 1, "fomo_score": 4, "stress_level": 4,
        "notifications_per_day": 60, "primary_platform": "TikTok"
    }])
    score_bad = rf_model.predict(rf_preprocessor.transform(sample_bad))[0]
    score_better = rf_model.predict(rf_preprocessor.transform(sample_better))[0]
    delta = score_better - score_bad
    assert delta > 0, f"Sanity Check Gagal: delta={delta} tidak lebih besar dari 0!"
    print(f"  ✓ Monotonisitas Lolos (Buruk: {score_bad:.1f} -> Baik: {score_better:.1f}, Delta: +{delta:.1f})")

    # Sanity Check 2: 3 Demo Presets
    presets = {
        "Mahasiswa Begadang": {
            "data": pd.DataFrame([{
                "daily_screen_time_hours": 9.5, "social_media_hours": 6.5, "sleep_hours": 4.5,
                "late_night_scrolling": 5, "fomo_score": 8, "stress_level": 8,
                "notifications_per_day": 180, "primary_platform": "TikTok"
            }]),
            "expected_persona": "Late-Night Doomscroller",
        },
        "Pekerja Sibuk": {
            "data": pd.DataFrame([{
                "daily_screen_time_hours": 7.0, "social_media_hours": 3.5, "sleep_hours": 6.0,
                "late_night_scrolling": 3, "fomo_score": 6, "stress_level": 6,
                "notifications_per_day": 120, "primary_platform": "Instagram"
            }]),
            "expected_persona": "Notification Chaser",
        },
        "Pengguna Seimbang": {
            "data": pd.DataFrame([{
                "daily_screen_time_hours": 3.5, "social_media_hours": 1.5, "sleep_hours": 8.0,
                "late_night_scrolling": 0, "fomo_score": 2, "stress_level": 2,
                "notifications_per_day": 40, "primary_platform": "YouTube"
            }]),
            "expected_persona": "Mindful Navigator",
        },
    }

    def assign_persona(row: pd.Series, cluster_id: int) -> int:
        """Hybrid Clinical-Driver Assignment (Hierarki Arketipe Berbasis Bukti Ilmiah)
        Sesuai docs/model_card.md §1 dan apps/api/app/services/ml_service.py"""
        if row["late_night_scrolling"] >= 4 and row["sleep_hours"] < 6.5:
            return 1
        elif (row["notifications_per_day"] >= 100 or row["fomo_score"] >= 6) and row["late_night_scrolling"] <= 3:
            return 2
        elif row["daily_screen_time_hours"] >= 7.0 or row["stress_level"] >= 6:
            return 3
        elif row["daily_screen_time_hours"] <= 5.0 and row["sleep_hours"] >= 7.0 and row["late_night_scrolling"] <= 2 and row["stress_level"] <= 4:
            return 4
        else:
            return persona_mapping[cluster_id]

    for name, p_info in presets.items():
        p_df = p_info["data"]
        sc = rf_model.predict(rf_preprocessor.transform(p_df))[0]
        p_scaled = cluster_scaler.transform(p_df[behavioral_features])
        cl = kmeans_model.predict(p_scaled)[0]
        pid = assign_persona(p_df.iloc[0], cl)
        pname = PERSONA_METADATA[pid]["name"]
        assert pname == p_info["expected_persona"], f"Mismatch persona preset {name}: dapat {pname}, harap {p_info['expected_persona']}"
        print(f"  ✓ Preset '{name}': Skor {sc:.1f} | Persona: {pname}")

    # 8. Ekspor 6 Artefak
    print("\n📦 Mengekspor 6 Artefak Model ke apps/api/app/models/ ...")
    joblib.dump(cluster_scaler, EXPORT_MODELS_DIR / "cluster_scaler.joblib")
    joblib.dump(kmeans_model, EXPORT_MODELS_DIR / "kmeans_persona.joblib")
    joblib.dump(rf_preprocessor, EXPORT_MODELS_DIR / "rf_preprocessor.joblib")
    joblib.dump(rf_model, EXPORT_MODELS_DIR / "rf_wellbeing.joblib")

    persona_map_dict = {
        "cluster_to_persona_id": {str(k): v for k, v in persona_mapping.items()},
        "personas": PERSONA_METADATA,
        "raw_centroids": raw_centroids.to_dict(orient="index"),
    }
    with open(EXPORT_MODELS_DIR / "persona_map.json", "w", encoding="utf-8") as f:
        json.dump(persona_map_dict, f, indent=2, ensure_ascii=False)

    metrics_dict = {
        "random_forest": {
            "r2_test": round(r2_rf, 4),
            "mae_test": round(mae_rf, 2),
            "cv_r2_mean": round(cv_mean, 4),
            "cv_r2_std": round(cv_std, 4),
        },
        "baseline_linear_regression": {
            "r2_test": round(r2_baseline, 4),
            "mae_test": round(mae_baseline, 2),
        },
        "kmeans": {
            "k": 4,
            "silhouette_score": round(sil_score, 4),
            "features": behavioral_features,
        },
        "feature_importance": importance_dict,
        "feature_ranges": feature_ranges,
    }
    with open(EXPORT_MODELS_DIR / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics_dict, f, indent=2, ensure_ascii=False)

    print("\n🎉 SELURUH PELATIHAN, SANITY CHECKS, DAN EKSPOR 6 ARTEFAK SUKSES!")


if __name__ == "__main__":
    main()
