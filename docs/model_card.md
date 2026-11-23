# Model Card: DetoxNet AI Models

## Model Details
* **Developer:** Tim DetoxNet (Techcomfest 2027)
* **Model Date:** Desember 2026
* **Model Type:**
  1. **Unsupervised Persona Clustering:** K-Means ($k=4$) pada 7 fitur numerik perilaku terstandarisasi (`cluster_scaler.joblib`, `kmeans_persona.joblib`).
  2. **Supervised Wellbeing Predictor:** Random Forest Regressor (`rf_preprocessor.joblib`, `rf_wellbeing.joblib`) pada 8 fitur (7 numerik + 1 platform ter-one-hot).
* **Lisensi:** Open-Source (Techcomfest 2027)

## Intended Use
* **Primary Use:** Refleksi diri digital dan pemetaan kebiasaan penggunaan layar bagi pelajar/mahasiswa.
* **Out of Scope / Larangan:** Diagnosis medis gangguan jiwa, kecanduan klinis, atau pengganti saran psikolog/psikiater profesional.

## Training Data & Metrik
* Dilatih pada dataset penggunaan media sosial dan kesehatan mental yang dipetakan secara jujur (lihat `ml/column_mapping.md`).
* Metrik evaluasi ($R^2$, MAE, 5-Fold Cross Validation, dan Permutation Importance) diekspor secara deterministik ke `apps/api/app/models/metrics.json`.
