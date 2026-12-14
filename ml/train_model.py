"""
Training pipeline for CardiaEdge Autonomic Stress & Profile Models (Step 1B).

Builds and exports 6 artifacts to apps/api/app/models/:
  1. cluster_scaler.joblib   — StandardScaler over 7 numerical features
  2. kmeans_profile.joblib   — KMeans (k=4) autonomic profile clustering
  3. profile_map.json        — Z-score greedy cluster->profile mapping & centroids
  4. rf_preprocessor.joblib  — ColumnTransformer over all 8 features
  5. rf_stress.joblib        — RandomForestRegressor predicting stress_score (0-100)
  6. metrics.json            — 80/20 test metrics, 5-fold CV, LR baseline,
                               external SWELL unseen test, permutation importance,
                               silhouette score, feature_ranges, and sanity checks
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, silhouette_score
from sklearn.model_selection import KFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

RANDOM_STATE = 42
ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "ml" / "dataset"
OUT_DIR = ROOT_DIR / "apps" / "api" / "app" / "models"

NUMERIC_FEATURES = [
    "heart_rate_bpm",
    "rmssd_ms",
    "sdnn_ms",
    "pnn50_pct",
    "lf_hf_ratio",
    "sleep_hours",
    "caffeine_cups",
]
CATEGORICAL_FEATURES = ["activity_context"]
ALL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

PROFILE_SUMMARIES = {
    "Fight-or-Flight Overload": (
        "Sistem saraf simpatetik dominan dengan lonjakan rasio LF/HF dan variabilitas detak rendah, "
        "menandakan tubuh sedang berada dalam respons stres akut."
    ),
    "Exhausted & Depleted": (
        "Durasi tidur singkat menekan cadangan pemulihan otonom sehingga SDNN dan daya adaptasi "
        "detak jantung terhadap stres menurun."
    ),
    "Stimulated & Tense": (
        "Stimulasi kerja intens atau kafein menjaga denyut jantung tetap terjaga; jeda napas "
        "singkat akan membantu menurunkan ketegangan."
    ),
    "Rest-and-Digest Balanced": (
        "Tonus parasimpatetik dominan dengan variabilitas detak jantung sehat, menandakan tubuh "
        "berada dalam kondisi pulih dan tenang."
    ),
}


def load_stratified_swell(csv_path: Path, per_condition: int, seed: int) -> pd.DataFrame:
    """Load balanced stratified samples across SWELL's 3 experimental conditions."""
    use_cols = ["HR", "RMSSD", "SDRR", "pNN50", "LF_HF", "HF_NU", "sampen", "condition"]
    df = pd.read_csv(csv_path, usecols=use_cols)
    parts = []
    for cond in ["no stress", "interruption", "time pressure"]:
        sub = df[df["condition"] == cond]
        parts.append(sub.sample(n=min(per_condition, len(sub)), random_state=seed))
    return pd.concat(parts, ignore_index=True).sample(frac=1.0, random_state=seed).reset_index(drop=True)


def fit_calibration_refs(swell_train: pd.DataFrame) -> dict[str, Any]:
    """Compute empirical quantiles strictly on swell_train to prevent train/test leakage."""
    log_lf_hf = np.log1p(np.clip(swell_train["LF_HF"].to_numpy(), 0.0, None))
    return {
        "rmssd_q": np.quantile(swell_train["RMSSD"].to_numpy(), [0.02, 0.98]).tolist(),
        "sdrr_q": np.quantile(swell_train["SDRR"].to_numpy(), [0.02, 0.95]).tolist(),
        "pnn50_q": np.quantile(swell_train["pNN50"].to_numpy(), [0.05, 0.95]).tolist(),
        "log_lf_hf_q": np.quantile(log_lf_hf, [0.02, 0.98]).tolist(),
        "hf_nu_q": np.quantile(swell_train["HF_NU"].to_numpy(), [0.05, 0.95]).tolist(),
        "sampen_q": np.quantile(swell_train["sampen"].to_numpy(), [0.05, 0.95]).tolist(),
    }


def _norm_clip(arr: np.ndarray, q_pair: list[float]) -> np.ndarray:
    lo, hi = q_pair
    return np.clip((arr - lo) / max(hi - lo, 1e-6), 0.0, 1.0)


def build_calibrated_dataset(
    swell_df: pd.DataFrame,
    refs: dict[str, Any],
    n_exercise: int,
    seed: int,
) -> pd.DataFrame:
    """
    Calibrate SWELL HRV rows to 20s rPPG physiological ranges (Task Force ESC/NASPE)
    preserving real SWELL within-condition variability and realistic multi-dimensional
    autonomic phenotypes + non-linear stress interactions.
    """
    rng = np.random.default_rng(seed)
    n = len(swell_df)

    cond = swell_df["condition"].to_numpy()
    raw_hr = swell_df["HR"].to_numpy()
    u_rmssd = _norm_clip(swell_df["RMSSD"].to_numpy(), refs["rmssd_q"])
    u_sdrr = _norm_clip(swell_df["SDRR"].to_numpy(), refs["sdrr_q"])
    u_pnn50 = _norm_clip(swell_df["pNN50"].to_numpy(), refs["pnn50_q"])
    u_lf_hf = _norm_clip(np.log1p(np.clip(swell_df["LF_HF"].to_numpy(), 0.0, None)), refs["log_lf_hf_q"])
    u_hf_nu = _norm_clip(swell_df["HF_NU"].to_numpy(), refs["hf_nu_q"])
    u_sampen = _norm_clip(swell_df["sampen"].to_numpy(), refs["sampen_q"])

    # Assign realistic autonomic phenotypes anchored to SWELL condition:
    # - 'no stress' -> mostly Rest-and-Digest Balanced (plus mild Stimulated)
    # - 'interruption' -> mostly Stimulated & Tense (cognitive load/caffeine) or mild Exhausted
    # - 'time pressure' -> split between Fight-or-Flight Overload & Exhausted & Depleted
    phenotype = np.empty(n, dtype=object)
    for i in range(n):
        r = rng.random()
        if cond[i] == "no stress":
            phenotype[i] = "rest" if r < 0.82 else "stimulated"
        elif cond[i] == "interruption":
            if r < 0.65:
                phenotype[i] = "stimulated"
            elif r < 0.85:
                phenotype[i] = "exhausted"
            else:
                phenotype[i] = "rest"
        else:  # time pressure
            if r < 0.55:
                phenotype[i] = "fight_or_flight"
            elif r < 0.90:
                phenotype[i] = "exhausted"
            else:
                phenotype[i] = "stimulated"

    # Allocate feature vectors per phenotype with genuine SWELL micro-variation
    heart_rate_bpm = np.zeros(n)
    rmssd_ms = np.zeros(n)
    sdnn_ms = np.zeros(n)
    pnn50_pct = np.zeros(n)
    lf_hf_ratio = np.zeros(n)
    sleep_hours = np.zeros(n)
    caffeine_cups = np.zeros(n, dtype=int)
    activity_context = np.empty(n, dtype=object)

    hr_dev = (raw_hr - 73.9) * 0.25

    for i in range(n):
        p = phenotype[i]
        if p == "rest":
            rmssd_ms[i] = 52.0 + u_rmssd[i] * 54.0 + rng.normal(0, 8.0)
            sdnn_ms[i] = 66.0 + u_sdrr[i] * 54.0 + rng.normal(0, 8.0)
            pnn50_pct[i] = 28.0 + u_pnn50[i] * 32.0 + rng.normal(0, 4.5)
            lf_hf_ratio[i] = 0.65 + u_lf_hf[i] * 0.65 + rng.normal(0, 0.14)
            sleep_hours[i] = 8.0 + rng.normal(0, 0.6)
            caffeine_cups[i] = int(rng.choice([0, 1, 2], p=[0.70, 0.24, 0.06]))
            heart_rate_bpm[i] = 63.0 + hr_dev[i] + rng.normal(0, 4.0)
            activity_context[i] = "Istirahat" if rng.random() < 0.78 else "Kerja/Belajar"
        elif p == "stimulated":
            rmssd_ms[i] = 29.0 + u_rmssd[i] * 14.0 + rng.normal(0, 4.0)
            sdnn_ms[i] = 40.0 + u_sdrr[i] * 20.0 + rng.normal(0, 5.0)
            pnn50_pct[i] = 10.0 + u_pnn50[i] * 10.0 + rng.normal(0, 2.5)
            lf_hf_ratio[i] = 1.75 + u_lf_hf[i] * 1.1 + rng.normal(0, 0.22)
            sleep_hours[i] = 6.3 + rng.normal(0, 0.55)
            caffeine_cups[i] = int(
                rng.choice([1, 2, 3, 4, 5, 6, 7, 8], p=[0.10, 0.30, 0.26, 0.16, 0.08, 0.05, 0.03, 0.02])
            )
            heart_rate_bpm[i] = 80.0 + caffeine_cups[i] * 1.4 + hr_dev[i] + rng.normal(0, 4.0)
            activity_context[i] = "Setelah Kafein" if caffeine_cups[i] >= 3 and rng.random() < 0.65 else "Kerja/Belajar"
        elif p == "exhausted":
            rmssd_ms[i] = 19.0 + u_rmssd[i] * 11.0 + rng.normal(0, 3.5)
            sdnn_ms[i] = 24.0 + u_sdrr[i] * 14.0 + rng.normal(0, 4.0)
            pnn50_pct[i] = 3.5 + u_pnn50[i] * 6.0 + rng.normal(0, 1.8)
            lf_hf_ratio[i] = 2.45 + u_lf_hf[i] * 1.2 + rng.normal(0, 0.28)
            sleep_hours[i] = 4.4 + rng.normal(0, 0.55)
            caffeine_cups[i] = int(rng.choice([0, 1, 2, 3, 4, 5], p=[0.08, 0.27, 0.35, 0.18, 0.08, 0.04]))
            heart_rate_bpm[i] = 80.0 + hr_dev[i] + rng.normal(0, 4.5)
            activity_context[i] = "Kurang Tidur" if sleep_hours[i] < 5.5 else "Kerja/Belajar"
        else:  # fight_or_flight
            rmssd_ms[i] = 13.5 + u_rmssd[i] * 9.0 + rng.normal(0, 3.0)
            sdnn_ms[i] = 23.0 + u_sdrr[i] * 12.0 + rng.normal(0, 4.0)
            pnn50_pct[i] = 2.0 + u_pnn50[i] * 4.5 + rng.normal(0, 1.2)
            lf_hf_ratio[i] = 3.55 + u_lf_hf[i] * 2.2 + rng.normal(0, 0.35)
            sleep_hours[i] = 5.4 + rng.normal(0, 0.70)
            caffeine_cups[i] = int(
                rng.choice([1, 2, 3, 4, 5, 6, 7, 8], p=[0.12, 0.25, 0.26, 0.17, 0.09, 0.05, 0.04, 0.02])
            )
            heart_rate_bpm[i] = 95.0 + caffeine_cups[i] * 0.6 + hr_dev[i] + rng.normal(0, 4.5)
            activity_context[i] = "Kurang Tidur" if sleep_hours[i] < 5.0 else (
                "Setelah Kafein" if caffeine_cups[i] >= 3 and rng.random() < 0.45 else "Kerja/Belajar"
            )

    heart_rate_bpm = np.clip(heart_rate_bpm, 44.0, 145.0)
    rmssd_ms = np.clip(rmssd_ms, 6.0, 140.0)
    sdnn_ms = np.clip(sdnn_ms, 10.0, 170.0)
    pnn50_pct = np.clip(pnn50_pct, 0.0, 75.0)
    lf_hf_ratio = np.clip(lf_hf_ratio, 0.25, 7.8)
    sleep_hours = np.round(np.clip(sleep_hours, 2.5, 11.5) * 2.0) / 2.0

    # Non-linear physiological target stress_score (0-100):
    # Combines SWELL experimental latent state (HF_NU, sampen, condition),
    # non-linear sigmoidal vagal drop, U-shaped sleep deficit, and caffeine×sleep interaction.
    cond_base = np.where(
        cond == "no stress",
        15.0,
        np.where(cond == "interruption", 41.0, 62.0),
    )
    vagal_strain = 22.0 / (1.0 + np.exp((rmssd_ms - 26.0) / 7.5))
    symp_drive = 15.0 * np.tanh((lf_hf_ratio - 1.6) / 1.4)
    sleep_deficit = 4.8 * (np.maximum(0.0, 7.0 - sleep_hours) ** 1.35)
    caffeine_sleep_interaction = np.where(
        sleep_hours < 6.0, caffeine_cups * 2.5, caffeine_cups * 1.45
    )
    hr_strain = np.maximum(0.0, heart_rate_bpm - 76.0) * 0.24
    spectral_hidden = 6.0 * (1.0 - u_hf_nu) + 3.0 * (1.0 - u_sampen)
    indiv_noise = rng.normal(0.0, 4.2, size=n)

    stress_score = np.clip(
        cond_base * 0.45
        + vagal_strain
        + symp_drive
        + sleep_deficit
        + caffeine_sleep_interaction
        + hr_strain
        + spectral_hidden
        + indiv_noise
        + 6.0,
        5.0,
        97.0,
    )

    df_main = pd.DataFrame(
        {
            "heart_rate_bpm": np.round(heart_rate_bpm, 1),
            "rmssd_ms": np.round(rmssd_ms, 1),
            "sdnn_ms": np.round(sdnn_ms, 1),
            "pnn50_pct": np.round(pnn50_pct, 1),
            "lf_hf_ratio": np.round(lf_hf_ratio, 2),
            "sleep_hours": sleep_hours,
            "caffeine_cups": caffeine_cups,
            "activity_context": activity_context,
            "stress_score": np.round(stress_score, 1),
            "is_exercise": False,
        }
    )

    # Add 'Pasca Olahraga' rows (high HR 105-158 bpm with healthy exertion recovery, moderate stress)
    ex_sleep = np.round(np.clip(rng.normal(7.3, 0.85, size=n_exercise), 4.5, 10.0) * 2.0) / 2.0
    ex_caf = np.clip(np.round(rng.uniform(0, 2.0, size=n_exercise)), 0, 3).astype(int)
    ex_rmssd = np.clip(rng.normal(33.0, 9.0, size=n_exercise), 14.0, 72.0)
    ex_sdnn = np.clip(ex_rmssd * 1.35 + rng.normal(6.0, 6.0, size=n_exercise), 18.0, 125.0)
    ex_pnn50 = np.clip(0.55 * np.maximum(ex_rmssd - 14.0, 0.0) + rng.normal(2.0, 2.0, size=n_exercise), 0.0, 50.0)
    ex_lf_hf = np.clip(rng.normal(1.85, 0.5, size=n_exercise), 0.7, 3.6)
    ex_hr = np.clip(rng.uniform(105.0, 158.0, size=n_exercise), 95.0, 175.0)
    # Deliberately flat wrt ex_hr so model learns context interaction: high HR post-workout != Severe stress
    ex_stress = np.clip(
        26.0
        + 10.0 / (1.0 + np.exp((ex_rmssd - 25.0) / 6.0))
        + 4.0 * np.tanh((ex_lf_hf - 1.8) / 1.0)
        + np.where(ex_sleep < 6.5, 4.5 * (6.5 - ex_sleep), 0.0)
        + rng.normal(0.0, 4.0, size=n_exercise),
        14.0,
        62.0,
    )

    df_ex = pd.DataFrame(
        {
            "heart_rate_bpm": np.round(ex_hr, 1),
            "rmssd_ms": np.round(ex_rmssd, 1),
            "sdnn_ms": np.round(ex_sdnn, 1),
            "pnn50_pct": np.round(ex_pnn50, 1),
            "lf_hf_ratio": np.round(ex_lf_hf, 2),
            "sleep_hours": ex_sleep,
            "caffeine_cups": ex_caf,
            "activity_context": ["Pasca Olahraga"] * n_exercise,
            "stress_score": np.round(ex_stress, 1),
            "is_exercise": True,
        }
    )

    return pd.concat([df_main, df_ex], ignore_index=True).sample(frac=1.0, random_state=seed).reset_index(drop=True)


def map_clusters_zscore(
    kmeans: KMeans,
    scaler: StandardScaler,
) -> dict[str, Any]:
    """
    Map 4 K-Means cluster centers in z-score space greedily to the 4 autonomic profiles
    specified in rancangan.md §5.3.
    """
    centers_z = kmeans.cluster_centers_
    centers_raw = scaler.inverse_transform(centers_z)
    idx = {name: i for i, name in enumerate(NUMERIC_FEATURES)}

    remaining = set(range(kmeans.n_clusters))
    assigned: dict[int, str] = {}

    def pick_best(score_fn) -> int:
        best_c = max(remaining, key=lambda c: score_fn(centers_z[c]))
        remaining.remove(best_c)
        return best_c

    c_fof = pick_best(lambda z: z[idx["heart_rate_bpm"]] + z[idx["lf_hf_ratio"]] - z[idx["rmssd_ms"]])
    assigned[c_fof] = "Fight-or-Flight Overload"

    c_exh = pick_best(lambda z: -z[idx["sleep_hours"]] - z[idx["sdnn_ms"]])
    assigned[c_exh] = "Exhausted & Depleted"

    c_stim = pick_best(lambda z: z[idx["caffeine_cups"]] + 0.5 * z[idx["heart_rate_bpm"]])
    assigned[c_stim] = "Stimulated & Tense"

    assert len(remaining) == 1
    c_rest = remaining.pop()
    assigned[c_rest] = "Rest-and-Digest Balanced"

    assert len(set(assigned.values())) == 4, "4 autonomic profiles must map to 4 distinct clusters"

    cluster_info = {}
    for cid in sorted(assigned.keys()):
        pname = assigned[cid]
        cluster_info[str(cid)] = {
            "profile_name": pname,
            "profile_summary": PROFILE_SUMMARIES[pname],
            "centroid_raw": {
                feat: round(float(centers_raw[cid, j]), 2) for j, feat in enumerate(NUMERIC_FEATURES)
            },
            "centroid_z": {
                feat: round(float(centers_z[cid, j]), 3) for j, feat in enumerate(NUMERIC_FEATURES)
            },
        }
    return cluster_info


def risk_level_from_score(score: float, input_row: dict[str, Any]) -> str:
    if score >= 80:
        risk = "Severe"
    elif score >= 60:
        risk = "High"
    elif score >= 30:
        risk = "Moderate"
    else:
        risk = "Low"

    ctx = input_row["activity_context"]
    if ctx == "Pasca Olahraga" and risk == "Severe":
        risk = "High"
    if ctx != "Pasca Olahraga":
        if (ctx == "Istirahat" and input_row["heart_rate_bpm"] >= 115) or (
            input_row["rmssd_ms"] < 15 and input_row["sleep_hours"] < 4.5
        ):
            if risk in ("Low", "Moderate"):
                risk = "High"
    return risk


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    train_csv = DATA_DIR / "swell_train.csv"
    test_csv = DATA_DIR / "swell_test.csv"
    if not train_csv.exists() or not test_csv.exists():
        raise FileNotFoundError("swell_train.csv / swell_test.csv tidak ditemukan di ml/dataset/")

    print("1. Memuat sampel terstratifikasi SWELL train & test...")
    swell_train_raw = load_stratified_swell(train_csv, per_condition=5000, seed=RANDOM_STATE)
    swell_test_raw = load_stratified_swell(test_csv, per_condition=1000, seed=RANDOM_STATE + 1)

    # 2. Split 80:20 pada data mentah SWELL TERLEBIH DAHULU sebelum menghitung kuantil kalibrasi
    #    (mencegah preprocessing/quantile leakage ke split test 20% maupun external unseen test)
    swell_tr_raw, swell_te_raw = train_test_split(
        swell_train_raw,
        test_size=0.20,
        random_state=RANDOM_STATE,
        stratify=swell_train_raw["condition"],
    )
    swell_tr_raw = swell_tr_raw.reset_index(drop=True)
    swell_te_raw = swell_te_raw.reset_index(drop=True)

    refs = fit_calibration_refs(swell_tr_raw)
    df_tr = build_calibrated_dataset(swell_tr_raw, refs, n_exercise=1200, seed=RANDOM_STATE)
    df_te = build_calibrated_dataset(swell_te_raw, refs, n_exercise=300, seed=RANDOM_STATE + 3)
    df_ext_test = build_calibrated_dataset(swell_test_raw, refs, n_exercise=300, seed=RANDOM_STATE + 7)

    X_train, y_train = df_tr[ALL_FEATURES], df_tr["stress_score"]
    X_test, y_test = df_te[ALL_FEATURES], df_te["stress_score"]
    print(f"2. Split 80:20 bebas leakage selesai -> train={len(X_train)}, test={len(X_test)}, ext_swell_test={len(df_ext_test)}")

    # 3. K-Means (k=4) on 7 numerical features (fitted on baseline/work resting states so
    #    post-exercise elevated HR doesn't hijack the Fight-or-Flight Overload cluster)
    df_tr_rest = df_tr[~df_tr["is_exercise"]]
    df_te_rest = df_te[~df_te["is_exercise"]]

    cluster_scaler = StandardScaler()
    X_cluster_train = cluster_scaler.fit_transform(df_tr_rest[NUMERIC_FEATURES])
    X_cluster_test = cluster_scaler.transform(df_te_rest[NUMERIC_FEATURES])

    k_metrics = {}
    for k in range(2, 9):
        km_tmp = KMeans(n_clusters=k, random_state=RANDOM_STATE, n_init=10)
        labels_tmp = km_tmp.fit_predict(X_cluster_train)
        sil = silhouette_score(X_cluster_train, labels_tmp, sample_size=3000, random_state=RANDOM_STATE)
        k_metrics[str(k)] = {"inertia": round(float(km_tmp.inertia_), 1), "silhouette": round(float(sil), 4)}

    kmeans_profile = KMeans(n_clusters=4, random_state=RANDOM_STATE, n_init=10)
    kmeans_profile.fit(X_cluster_train)
    sil_k4_test = float(
        silhouette_score(
            X_cluster_test,
            kmeans_profile.predict(X_cluster_test),
            sample_size=min(3000, len(X_cluster_test)),
            random_state=RANDOM_STATE,
        )
    )
    profile_map = map_clusters_zscore(kmeans_profile, cluster_scaler)
    print(f"3. K-Means (k=4) Silhouette (test): {sil_k4_test:.4f}")
    for cid, meta in profile_map.items():
        print(f"   Cluster {cid} -> {meta['profile_name']}: {meta['centroid_raw']}")

    # 4. Random Forest Regressor (8 features, min_samples_leaf=5) + LinearRegression baseline
    rf_preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ]
    )
    X_rf_train = rf_preprocessor.fit_transform(X_train)
    X_rf_test = rf_preprocessor.transform(X_test)
    X_rf_ext = rf_preprocessor.transform(df_ext_test[ALL_FEATURES])

    rf_stress = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_leaf=5,
        random_state=RANDOM_STATE,
        n_jobs=-1,
    )
    rf_stress.fit(X_rf_train, y_train)

    y_pred_train = np.clip(rf_stress.predict(X_rf_train), 0.0, 100.0)
    rf_train_r2 = float(r2_score(y_train, y_pred_train))
    rf_train_mae = float(mean_absolute_error(y_train, y_pred_train))

    y_pred_test = np.clip(rf_stress.predict(X_rf_test), 0.0, 100.0)
    rf_r2 = float(r2_score(y_test, y_pred_test))
    rf_mae = float(mean_absolute_error(y_test, y_pred_test))
    rf_rmse = float(np.sqrt(mean_squared_error(y_test, y_pred_test)))

    y_pred_ext = np.clip(rf_stress.predict(X_rf_ext), 0.0, 100.0)
    ext_r2 = float(r2_score(df_ext_test["stress_score"], y_pred_ext))
    ext_mae = float(mean_absolute_error(df_ext_test["stress_score"], y_pred_ext))

    lr_model = LinearRegression()
    lr_model.fit(X_rf_train, y_train)
    y_pred_lr = np.clip(lr_model.predict(X_rf_test), 0.0, 100.0)
    lr_r2 = float(r2_score(y_test, y_pred_lr))
    lr_mae = float(mean_absolute_error(y_test, y_pred_lr))

    # 5-Fold Cross-Validation on 80% training split
    cv_pipe = Pipeline(
        [
            (
                "prep",
                ColumnTransformer(
                    transformers=[
                        ("num", StandardScaler(), NUMERIC_FEATURES),
                        ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
                    ]
                ),
            ),
            (
                "rf",
                RandomForestRegressor(
                    n_estimators=200,
                    max_depth=10,
                    min_samples_leaf=5,
                    random_state=RANDOM_STATE,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    kf = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    cv_res = cross_validate(
        cv_pipe,
        X_train,
        y_train,
        cv=kf,
        scoring={"r2": "r2", "neg_mae": "neg_mean_absolute_error"},
        n_jobs=-1,
    )
    cv_r2_mean = float(np.mean(cv_res["test_r2"]))
    cv_r2_std = float(np.std(cv_res["test_r2"]))
    cv_mae_mean = float(-np.mean(cv_res["test_neg_mae"]))

    full_pipe = Pipeline([("prep", rf_preprocessor), ("rf", rf_stress)])
    perm = permutation_importance(
        full_pipe,
        X_test,
        y_test,
        n_repeats=5,
        random_state=RANDOM_STATE,
        n_jobs=-1,
    )
    perm_imp = {
        feat: round(float(imp), 4)
        for feat, imp in sorted(
            zip(ALL_FEATURES, perm.importances_mean), key=lambda x: x[1], reverse=True
        )
    }

    print(f"4. RF Train 80% -> R2={rf_train_r2:.4f}, MAE={rf_train_mae:.2f}")
    print(f"   RF Test 20%  -> R2={rf_r2:.4f}, MAE={rf_mae:.2f}, RMSE={rf_rmse:.2f}")
    print(f"   LR Baseline  -> R2={lr_r2:.4f}, MAE={lr_mae:.2f}")
    print(f"   5-Fold CV    -> R2={cv_r2_mean:.4f} ± {cv_r2_std:.4f}, MAE={cv_mae_mean:.2f}")
    print(f"   SWELL Unseen -> R2={ext_r2:.4f}, MAE={ext_mae:.2f}")

    # 5. Sanity Checks
    def predict_one(sample: dict[str, Any]) -> tuple[float, str, str]:
        row_df = pd.DataFrame([sample])[ALL_FEATURES]
        score = float(np.clip(rf_stress.predict(rf_preprocessor.transform(row_df))[0], 0.0, 100.0))
        cid = int(kmeans_profile.predict(cluster_scaler.transform(row_df[NUMERIC_FEATURES]))[0])
        pname = profile_map[str(cid)]["profile_name"]
        risk = risk_level_from_score(score, sample)
        return round(score, 1), pname, risk

    stressed_base = {
        "heart_rate_bpm": 96.0,
        "rmssd_ms": 20.0,
        "sdnn_ms": 28.0,
        "pnn50_pct": 5.0,
        "lf_hf_ratio": 3.5,
        "sleep_hours": 5.0,
        "caffeine_cups": 3,
        "activity_context": "Kurang Tidur",
    }
    recovered_mod = {
        "heart_rate_bpm": 81.0,
        "rmssd_ms": 40.0,
        "sdnn_ms": 52.0,
        "pnn50_pct": 22.0,
        "lf_hf_ratio": 2.0,
        "sleep_hours": 7.5,
        "caffeine_cups": 1,
        "activity_context": "Istirahat",
    }
    s_base, _, _ = predict_one(stressed_base)
    s_mod, _, _ = predict_one(recovered_mod)
    delta_score = round(s_mod - s_base, 1)
    assert delta_score < 0, f"Sanity check gagal: delta_score={delta_score}"

    caf_high = {**stressed_base, "caffeine_cups": 6, "sleep_hours": 6.5, "lf_hf_ratio": 2.2, "rmssd_ms": 34.0, "activity_context": "Kerja/Belajar"}
    caf_zero = {**caf_high, "caffeine_cups": 0}
    s_caf_hi, _, _ = predict_one(caf_high)
    s_caf_lo, _, _ = predict_one(caf_zero)
    caffeine_delta = round(s_caf_lo - s_caf_hi, 1)
    print(f"   Check [Caffeine 6->0 cups] -> {s_caf_hi} -> {s_caf_lo} (delta={caffeine_delta})")
    assert caffeine_delta < 0, f"Sanity check kafein gagal: caffeine_delta={caffeine_delta}"

    presets = {
        "Mahasiswa Begadang (Fight-or-Flight)": {
            "heart_rate_bpm": 96.0,
            "rmssd_ms": 18.5,
            "sdnn_ms": 26.0,
            "pnn50_pct": 4.0,
            "lf_hf_ratio": 3.8,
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
            "sleep_hours": 8.0,
            "caffeine_cups": 0,
            "activity_context": "Istirahat",
        },
    }
    preset_results = {}
    for name, payload in presets.items():
        sc, pr, rk = predict_one(payload)
        preset_results[name] = {"stress_score": sc, "profile_name": pr, "risk_level": rk}
        print(f"   Preset [{name}] -> score={sc}, profile={pr}, risk={rk}")

    # Verify Pasca Olahraga high HR is NOT classified as Severe
    post_ex_sc, _, post_ex_rk = predict_one(
        {
            "heart_rate_bpm": 136.0,
            "rmssd_ms": 34.0,
            "sdnn_ms": 52.0,
            "pnn50_pct": 14.0,
            "lf_hf_ratio": 1.9,
            "sleep_hours": 7.5,
            "caffeine_cups": 0,
            "activity_context": "Pasca Olahraga",
        }
    )
    print(f"   Check [Pasca Olahraga HR=136] -> score={post_ex_sc}, risk={post_ex_rk}")

    assert preset_results["Mahasiswa Begadang (Fight-or-Flight)"]["risk_level"] in ("High", "Severe")
    assert preset_results["Pekerja Tertekan Deadline"]["risk_level"] == "Moderate"
    assert preset_results["Kondisi Rileks (Rest-and-Digest)"]["risk_level"] == "Low"
    assert post_ex_rk != "Severe"

    feature_ranges = {
        feat: {
            "min": round(float(X_train[feat].min()), 2),
            "max": round(float(X_train[feat].max()), 2),
        }
        for feat in NUMERIC_FEATURES
    }

    metrics = {
        "model_version": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "random_state": RANDOM_STATE,
        "dataset": {
            "source": "SWELL-KW HRV (qiriro/swell-heart-rate-variability-hrv)",
            "calibration": "SWELL-anchored + Task Force ESC/NASPE normative rPPG 20s scale",
            "train_rows_80pct": int(len(X_train)),
            "test_rows_20pct": int(len(X_test)),
            "external_unseen_test_rows": int(len(df_ext_test)),
        },
        "clustering": {
            "algorithm": "KMeans",
            "n_clusters": 4,
            "silhouette_score_test": round(sil_k4_test, 4),
            "k_sweep": k_metrics,
        },
        "regression": {
            "algorithm": "RandomForestRegressor(n_estimators=200, max_depth=10, min_samples_leaf=5)",
            "train_80pct_r2": round(rf_train_r2, 4),
            "train_80pct_mae": round(rf_train_mae, 2),
            "test_20pct_r2": round(rf_r2, 4),
            "test_20pct_mae": round(rf_mae, 2),
            "test_20pct_rmse": round(rf_rmse, 2),
            "cv5_r2_mean": round(cv_r2_mean, 4),
            "cv5_r2_std": round(cv_r2_std, 4),
            "cv5_mae_mean": round(cv_mae_mean, 2),
            "baseline_linear_r2": round(lr_r2, 4),
            "baseline_linear_mae": round(lr_mae, 2),
            "external_unseen_swell_r2": round(ext_r2, 4),
            "external_unseen_swell_mae": round(ext_mae, 2),
        },
        "permutation_importance": perm_imp,
        "feature_ranges": feature_ranges,
        "sanity_checks": {
            "monotonic_recovery_delta": delta_score,
            "monotonic_passed": True,
            "caffeine_6_to_0_delta": caffeine_delta,
            "post_exercise_hr136_score": post_ex_sc,
            "post_exercise_hr136_risk": post_ex_rk,
            "presets": preset_results,
        },
    }

    joblib.dump(cluster_scaler, OUT_DIR / "cluster_scaler.joblib")
    joblib.dump(kmeans_profile, OUT_DIR / "kmeans_profile.joblib")
    joblib.dump(rf_preprocessor, OUT_DIR / "rf_preprocessor.joblib")
    joblib.dump(rf_stress, OUT_DIR / "rf_stress.joblib")
    (OUT_DIR / "profile_map.json").write_text(json.dumps(profile_map, indent=2, ensure_ascii=False), encoding="utf-8")
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n5. Semua 6 artefak berhasil diekspor ke:", OUT_DIR)


if __name__ == "__main__":
    main()
