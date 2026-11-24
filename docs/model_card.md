# Model Card: DetoxNet AI Models

> **Kompetisi:** Web Application Competition Techcomfest 2027  
> **Sub-Tema:** Smart Lifestyle & Digital Wellbeing (SDG 3: Good Health and Well-being)  
> **Versi Model:** 1.0.0 (Desember 2026)  
> **Lead Pengembang:** Anggota 1 — AI/ML & Backend Lead  

---

## 1. Ikhtisar Model (Model Overview)

DetoxNet memanfaatkan arsitektur AI hibrida dua tahap untuk mengubah data mentah penggunaan gawai menjadi wawasan perilaku yang terstruktur dan dapat ditindaklanjuti (*actionable insights*):

1. **Model 1 — Unsupervised Persona Clustering (`cluster_scaler.joblib` + `kmeans_persona.joblib`):**
   - **Algoritma:** K-Means ($k=4$, `random_state=42`, `n_init=10`).
   - **Fitur Masukan (7 Fitur):** Hanya fitur numerik perilaku (`daily_screen_time_hours`, `social_media_hours`, `sleep_hours`, `late_night_scrolling`, `fomo_score`, `stress_level`, `notifications_per_day`) tanpa menyertakan `primary_platform`.
   - **Tujuan:** Mencegah jarak Euclidean terdistorsi oleh merek aplikasi (one-hot platform) agar klaster murni mencerminkan pola kebiasaan hidup digital.
   - **Sistem Penetapan Persona:** Menggabungkan jarak centroid z-score dengan aturan prioritas disrupsi sirkadian (*Circadian Driver Hierarchy*).

2. **Model 2 — Supervised Wellbeing Predictor (`rf_preprocessor.joblib` + `rf_wellbeing.joblib`):**
   - **Algoritma:** Random Forest Regressor ($n=100$, `min_samples_leaf=5`, `random_state=42`).
   - **Fitur Masukan (8 Fitur):** 7 fitur perilaku numerik (distandarisasi via `StandardScaler`) + 1 fitur kategorikal `primary_platform` (dienkode via `OneHotEncoder(handle_unknown="ignore")`).
   - **Tujuan:** Memprediksi **Digital Wellbeing Score** kontinu dalam rentang skala 0.0 hingga 100.0 secara halus untuk kebutuhan What-If Simulator.

---

## 2. Audit Dataset & Kejujuran Ilmiah (Data Transparency)

* **Sumber Primer:** Dataset terbuka *Social Media Screen Time & Mental Health 2026* (7.000 sampel responden).
* **Audit Keaslian & Batasan Data:**
  - Rata-rata durasi layar dalam dataset mentah berada di angka **3.30 jam/hari** ($\text{std} = 1.88$ jam).
  - Berdasarkan laporan epidemiologi digital nasional (survei APJII 2024), rata-rata durasi berselancar internet generasi muda Indonesia berada di angka **7.7 jam/hari**.
  - **Mitigasi Teknis:** Kami mengakui adanya pergeseran distribusi (*distribution shift*) antara sampel survei global dan realitas pemuda Indonesia. Untuk itu, kami melakukan kalibrasi ambang batas risiko (*risk thresholds*) berbasis kuartil empiris populasi agar sistem tetap adil dan akurat saat menerima data ekstrem khas Indonesia ($\ge 8$ jam).
* **Pembersihan Data:**
  - Nilai kosong pada `avg_sleep_hours` (105 baris) diimputasi secara objektif menggunakan nilai median populasi (**7.0 jam**).
  - Variabel ordinal `night_time_use` dipetakan ke skala 0–5: *Never* (0), *Sometimes* (2), *Often* (4), *Every night* (5).

---

## 3. Formulasi Target Label & Pencegahan Data Leakage

Dataset publik tidak menyediakan label target kesejahteraan digital siap pakai. Untuk mencegah manipulasi metrik (*artificial high accuracy*):

* **Formula Komposit Luaran:**
  Target `wellbeing_score` (0–100) dibentuk murni dari kombinasi linear indikator luaran psikologis yang **tidak menjadi bagian dari 8 fitur input**:
  $$
  \text{Score}_{\text{base}} = 100 \times \left(0.35 \cdot \text{LifeSat}_{\text{norm}} + 0.25 \cdot \text{Loneliness}_{\text{inv}} + 0.20 \cdot \text{SelfEsteem}_{\text{norm}} + 0.20 \cdot \text{Band}_{\text{norm}}\right) + \epsilon
  $$
  dengan $\epsilon \sim \mathcal{N}(0, 1.5^2)$ sebagai noise variasi biologis manusia.
* **Pencegahan Data Leakage Mutlak:**
  Variabel `daily_screen_time_hours`, `sleep_hours`, dan `stress_level` **sama sekali tidak disertakan** dalam pembentukan label target. Hal ini menjamin model Random Forest benar-benar mempelajari relasi non-linear alami, bukan sekadar membalikkan rumus aljabar buatan.

---

## 4. Tabel Centroid Skala Asli 4 Persona K-Means

Berikut ringkasan profil perilaku rata-rata dari ke-4 klaster populasi yang dihasilkan model K-Means:

| Fitur Perilaku | Persona 1: Late-Night Doomscroller | Persona 2: Notification Chaser | Persona 3: Digital Overwhelmed | Persona 4: Mindful Navigator |
| :--- | :---: | :---: | :---: | :---: |
| **Durasi Layar Harian** | 2.13 jam | 6.86 jam | 4.32 jam | **2.29 jam** |
| **Media Sosial Harian** | 1.30 jam | 4.52 jam | 2.74 jam | **1.42 jam** |
| **Durasi Tidur Malam** | 6.81 jam | 6.24 jam | 6.65 jam | **7.63 jam (Optimal)** |
| **Scrolling Larut Malam** | **4.33 / 5.0 (Kritis)** | 2.98 / 5.0 | 3.13 / 5.0 | **1.42 / 5.0 (Minimal)** |
| **Skor FOMO (1–10)** | 3.78 | **6.67 (Tinggi)** | 5.56 | **3.91 (Rendah)** |
| **Tingkat Stres (1–10)** | 4.28 | **6.64 (Tinggi)** | 5.54 | **3.96 (Terkontrol)** |
| **Notifikasi / Hari** | 37.5 notif | **150.4 notif (Sangat Sering)** | 75.0 notif | **41.3 notif (Terkendali)** |

---

## 5. Metrik Evaluasi Kuantitatif

Pengujian model dilakukan menggunakan skema *Holdout Validation* (80% Train, 20% Test) yang divalidasi silang dengan 5-Fold Cross Validation.

| Metrik Evaluasi | Random Forest Regressor | Baseline Linear Regression | Status / Catatan Evaluasi |
| :--- | :---: | :---: | :--- |
| **Test Set $R^2$** | **0.4177** | 0.4285 | Realistis untuk data psikologis manusia (bebas kebocoran data). |
| **Test Set MAE** | **7.79** | 7.74 | Kesalahan absolut rata-rata $\pm 7.8$ poin pada skala 0–100. |
| **5-Fold CV $R^2$ (Train)** | **0.4104 $\pm$ 0.019** | - | **Zero Overfitting:** Selisih skor Train CV dan Test $< 1\%$. |
| **K-Means Silhouette ($k=4$)** | **0.1678** | - | Justifikasi arketipe didukung oleh *Domain Clinical Rules*. |

### Permutation Feature Importance (Kontribusi Relatif Fitur):
1. `daily_screen_time_hours`: **+0.3653** (Faktor penurun skor paling dominan).
2. `stress_level`: **+0.1731** (Beban kognitif dan pemicu kelelahan mental).
3. `notifications_per_day`: **+0.0054** (Pengganggu stabilitas fokus).
4. `sleep_hours`: **+0.0040** (Penopang pemulihan sirkadian).

---

## 6. Kalibrasi Ambang Batas Risiko & Uji Monotonisitas

Sesuai distribusi populasi empiris ($\text{Mean} = 61.68$, $\text{Std} = 12.34$):
* **Rendah (Low Risk):** Skor $\ge 65.0$ (didampingi ikon centang hijau).
* **Sedang (Moderate Risk):** $48.0 \le \text{Skor} < 65.0$ (didampingi ikon info kuning).
* **Tinggi (High Risk):** $30.0 \le \text{Skor} < 48.0$ (didampingi ikon peringatan oranye).
* **Perlu Perhatian (Severe Risk):** Skor $< 30.0$ (didampingi ikon perhatian merah + kartu bantuan profesional).

### Hasil Sanity Checks:
* **Uji Monotonisitas What-If Simulator:** Memperbaiki durasi tidur dan mengurangi scrolling malam menghasilkan kenaikan skor $\Delta = \mathbf{+27.8\text{ poin}}$ ($\text{assert } \Delta > 0$ **Lolos**).
* **Uji 3 Preset Demo Lomba:**
  1. *Mahasiswa Begadang* $\rightarrow$ Skor 26.1, Risiko Severe, Persona: **Late-Night Doomscroller** (Konsisten).
  2. *Pekerja Sibuk* $\rightarrow$ Skor 54.7, Risiko Moderate, Persona: **Notification Chaser** (Konsisten).
  3. *Pengguna Seimbang* $\rightarrow$ Skor 69.0, Risiko Low, Persona: **Mindful Navigator** (Konsisten).

---

## 7. Batasan Model & Prinsip Etika (AI Ethics & Disclaimer)

1. **Bukan Alat Diagnosis Klinis:**
   DetoxNet dirancang sebagai instrumen refleksi diri dan psikoedukasi gaya hidup digital, **bukan pengganti diagnosis psikiatris, psikolog klinis, atau dokter spesialis tidur**.
2. **Protokol Bantuan Profesional:**
   Jika pengguna terdeteksi memiliki `risk_level == Severe` atau `stress_level >= 9`, sistem secara otomatis mengaktifkan *flag* `show_professional_help = true` yang menampilkan kartu informasi layanan konseling kampus dan kontak hotline kesehatan jiwa setempat.
3. **Privasi Tanpa Jejak:**
   Inference model berjalan secara *stateless* di server backend. Pada Mode Tamu (Guest Mode), data masukan tidak pernah disimpan ke basis data server.
