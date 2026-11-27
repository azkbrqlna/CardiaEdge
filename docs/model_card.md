# Model Card — CardiaEdge PulseCam rPPG & Autonomic Stress Engine

Dokumen ini merangkum arsitektur sinyal rPPG, asal dataset HRV, metodologi kalibrasi, hasil evaluasi model Machine Learning, serta batasan etis dan teknis **CardiaEdge** berdasarkan artefak nyata di [`apps/api/app/models/metrics.json`](../apps/api/app/models/metrics.json), [`apps/api/app/models/profile_map.json`](../apps/api/app/models/profile_map.json), [`ml/train_model.py`](../ml/train_model.py), dan [`apps/api/app/services/ml_service.py`](../apps/api/app/services/ml_service.py).

---

## 1. Identitas & Tujuan Penggunaan

| Atribut | Nilai |
| :--- | :--- |
| **Nama Sistem** | CardiaEdge Autonomic Stress & Profile Engine |
| **Versi Model** | `2026-11-25` (`random_state = 42`) |
| **Komponen** | 1) Edge rPPG Browser Engine (POS + HRV), 2) K-Means Profile Clustering (`k = 4`), 3) Random Forest Stress Predictor, 4) Aturan Keselamatan Deterministik |
| **Tujuan Penggunaan** | Skrining kebugaran kardiovaskular & kesadaran stres otonom secara non-kontak untuk gaya hidup sehat (SDG 3). |
| **Larangan Penggunaan** | **Bukan alat diagnosis medis**, bukan pengganti EKG klinis, dan tidak digunakan untuk mendiagnosis aritmia, hipertensi, atau gangguan kejiwaan. |
| **Privasi Biometrik** | Pemrosesan video & ekstraksi wajah berjalan **100% lokal di browser**. Server FastAPI bersifat *stateless* dan hanya menerima metrik numerik teragregasi tanpa menyimpan video/gambar maupun log biometrik. |

---

## 2. Pipeline Ekstraksi Sinyal rPPG (Browser Edge AI)

Pemindaian 20 detik di browser mengekstrak metrik jantung dari aliran webcam tanpa mengirim frame ke server:

1. **Deteksi Wajah & ROI:** `@mediapipe/tasks-vision` (`FaceLandmarker`, 468 landmark) mengunci 3 area kapiler kulit: **Dahi** (landmark `10, 67, 109, 338, 297, 151`), **Pipi Kiri**, dan **Pipi Kanan**.
2. **Ekstraksi RGB & Algoritma POS (*Plane-Orthogonal-to-Skin*, Wang et al. 2017):**
   - Pada setiap jendela geser **1,6 detik**, rata-rata kanal `(R, G, B)` dinormalisasi terhadap rata-rata jendelanya:
     $$C_n = \frac{C}{\mu(C)}$$
   - Proyeksi ke dua sumbu ortogonal terhadap variasi intensitas cahaya & gerakan kepala:
     $$S_1 = G_n - B_n, \qquad S_2 = G_n + B_n - 2 R_n$$
   - Penggabungan sinyal *Blood Volume Pulse* (BVP):
     $$h = S_1 + \frac{\sigma(S_1)}{\sigma(S_2)} \cdot S_2$$
3. **Resampling & Filter Bandpass:** Sinyal BVP di-resampling ke **30 Hz**, dilakukan *detrending*, lalu difilter bandpass **0,7–3,5 Hz** (setara **42–210 BPM**).
4. **Ekstraksi IBI & Metrik HRV:**
   - **BPM utama:** gabungan deteksi puncak spektrum FFT (interpolasi parabolik) dan rata-rata *Inter-Beat Interval* (IBI).
   - **Filter artefak IBI:** hanya menerima interval **300–1500 ms** dan membuang outlier di luar **±20%** dari median lokal.
   - **Time-Domain HRV:** `SDNN` (ms), `RMSSD` (ms, indikator tonus vagal/parasimpatetik), dan `pNN50` (%).
   - **Rasio `LF/HF`:** perbandingan daya spektral IBI pada pita `LF (0,04–0,15 Hz)` terhadap `HF (0,15–0,40 Hz)`.
   - **Signal Quality Index (`SQI`, 0–100):** gabungan *Spectral SNR* di pita detak jantung, stabilitas posisi landmark wajah, dan kecukupan kecerahan ROI.

> **Catatan Kejujuran Ilmiah (`LF/HF` Ultra-Pendek):** Standar klinis Task Force ESC/NASPE merekomendasikan perekaman 5 menit untuk analisis spektral `LF/HF` yang stabil. Pada pemindaian 20–30 detik di CardiaEdge, nilai `LF/HF` dilaporkan sebagai **estimasi jendela ultra-pendek** dan selalu dikombinasikan dengan metrik domain waktu (`RMSSD`, `SDNN`) yang lebih stabil pada durasi singkat.

---

## 3. Dataset, Strategi Kalibrasi & Pencegahan *Data Leakage*

### 3.1 Asal Dataset & Ukuran Sampel
- **Dataset Dasar:** SWELL Heart Rate Variability (HRV) Dataset (`qiriro/swell-heart-rate-variability-hrv`, eksperimen SWELL-KW oleh Radboud University — 25 partisipan pada 3 kondisi: `no stress`, `interruption`, dan `time pressure`).
  - `ml/dataset/swell_train.csv`: 369.289 baris, 36 kolom, 0 nilai hilang.
  - `ml/dataset/swell_test.csv`: 41.033 baris, 36 kolom, 0 nilai hilang.
- **Sampel Latih & Uji yang Digunakan (`metrics.json`):**
  - Dari `swell_train.csv`, diambil sampel terstratifikasi seimbang `5.000` baris per kondisi (`15.000` baris) ditambah `1.500` baris skenario `Pasca Olahraga` → total `16.500` baris, lalu di-split **80:20** (`random_state=42`):
    - **Train (80%):** `13.200` baris
    - **Test (20%):** `3.300` baris
  - **External Unseen Test:** dari `swell_test.csv` yang terpisah penuh, diambil `1.000` baris per kondisi (`3.000` baris) ditambah `300` baris `Pasca Olahraga` → total **`3.300` baris**.
  - Referensi kuantil kalibrasi (`fit_calibration_refs`) dihitung **hanya dari sampel latih** (`swell_train`) agar tidak terjadi kebocoran informasi ke data uji.

### 3.2 Mengapa Menggunakan Pendekatan Hibrida Terkalibrasi?
Hasil audit di [`ml/column_mapping.md`](../ml/column_mapping.md) menunjukkan adanya *distribution shift* antara angka mentah SWELL (EKG laboratorium *sliding window* 5 menit) dan skala normatif rPPG 20 detik (Task Force ESC/NASPE; Shaffer & Ginsberg 2017):
- Di SWELL mentah, `RMSSD` terkunci sempit di `5,53–26,63 ms` dan `LF_HF` bisa melonjak hingga `2,32–7796,44`. Jika model dilatih langsung di atas angka absolut tersebut, input pengguna webcam normal (`RMSSD = 58 ms`, `LF/HF = 0,8`) akan menjadi *out-of-distribution*.
- SWELL juga tidak menyertakan fitur konteks gaya hidup (`sleep_hours`, `caffeine_cups`, `activity_context`).

**Solusi Hibrida:**
1. Variasi mikro dan arah perubahan fisiologis (`no stress` → `interruption` → `time pressure`, di mana `LF_HF` naik dan `HF_NU` turun) tetap berjangkar pada baris asli SWELL via pemetaan kuantil (`_norm_clip`).
2. Fitur HRV dikalibrasi ke skala fisiologis normatif rPPG 20 detik, sementara fitur konteks gaya hidup disintesis secara berkorelasi berdasar fisiologi + *noise* terkontrol.
3. Ditambahkan sampel `Pasca Olahraga` (`HR 105–158 bpm` dengan stres psikologis rendah–sedang `14–62`) agar denyut jantung tinggi setelah berolahraga tidak diklasifikasikan sebagai *Severe Fight-or-Flight*.

### 3.3 Strategi Label Target `stress_score` (0–100, Bebas Leakage)
Target `stress_score` dibangun dari:
- Baseline kondisi eksperimen SWELL (`no stress` = 15, `interruption` = 41, `time pressure` = 62, dikalikan bobot 0,45),
- State laten spektral dari kolom SWELL yang **tidak dimasukkan sebagai fitur input** (`HF_NU` dan `sampen`),
- Respons non-linear fisiologis (kurva sigmoid penurunan vagal `RMSSD`, fungsi `tanh` dorongan simpatetik `LF/HF`, defisit tidur eksponensial, serta interaksi non-linear `caffeine_cups × sleep_hours`),
- *Noise* variasi individual ($\mathcal{N}(0, 4{,}2)$).

---

## 4. Fitur Input Model & Rentang Data Latih

Model memproses **8 fitur** (7 numerik + 1 kategorikal), dengan rentang aktual data latih dari `metrics.json`:

| Fitur | Tipe | Batas API (`rancangan.md`) | Min Data Latih (`metrics.json`) | Max Data Latih (`metrics.json`) | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `heart_rate_bpm` | float | `40 – 180` | `46,4` | `158,0` | Denyut jantung (BPM) |
| `rmssd_ms` | float | `5 – 150` | `6,3` | `89,1` | Variabilitas antar-detak berurutan (ms) |
| `sdnn_ms` | float | `8 – 180` | `10,0` | `114,3` | Standar deviasi interval NN (ms) |
| `pnn50_pct` | float | `0 – 80` | `0,0` | `58,6` | Persentase selisih IBI > 50 ms (%) |
| `lf_hf_ratio` | float | `0,2 – 8,0` | `0,25` | `6,71` | Rasio daya Low/High Frequency |
| `sleep_hours` | float | `2 – 12` | `2,5` | `10,0` | Durasi tidur malam terakhir (jam) |
| `caffeine_cups` | int | `0 – 8` | `0,0` | `4,0` | Asupan kafein hari ini (cangkir) |
| `activity_context` | enum | 5 kategori | — | — | `Istirahat`, `Kerja/Belajar`, `Setelah Kafein`, `Kurang Tidur`, `Pasca Olahraga` |

---

## 5. Hasil Evaluasi Model (`metrics.json` & `profile_map.json`)

### 5.1 K-Means Autonomic Profile Clustering (`k = 4`)
- **Fitur:** 7 fitur numerik (tanpa `activity_context`), distandarisasi dengan `StandardScaler` (`cluster_scaler.joblib`), dilatih pada subset non-olahraga agar HR tinggi pasca olahraga tidak membajak klaster *Fight-or-Flight*.
- **Pemilihan `k = 4` (K-Sweep pada data latih):**

| $k$ | Inertia | Silhouette Score |
| :--- | :--- | :--- |
| `2` | `26256,3` | `0,6054` |
| `3` | `17500,4` | `0,4558` |
| **`4` (Dipilih)** | **`13391,2`** | **`0,4782`** *(uji: `0,4789`)* |
| `5` | `12132,7` | `0,3533` |
| `6` | `11057,7` | `0,2985` |
| `7` | `10127,8` | `0,2839` |
| `8` | `9604,1` | `0,2591` |

`k = 4` dipilih karena memberikan *silhouette score* lebih tinggi daripada `k = 3` dan `k = 5..8` sekaligus memetakan 4 fenotipe otonom yang bermakna secara klinis.

- **Pemetaan 4 Klaster & Centroid Aktual (`profile_map.json`):**

| ID | Profil Otonom | HR (bpm) | RMSSD (ms) | SDNN (ms) | pNN50 (%) | LF/HF | Tidur (jam) | Kafein |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0` | **Fight-or-Flight Overload** | `94,61` *(z +1,291)* | `17,42` *(z -1,155)* | `26,94` *(z -1,012)* | `3,37` *(z -0,991)* | `4,47` *(z +1,633)* | `5,40` *(z -0,646)* | `2,43` *(z +0,560)* |
| `1` | **Rest-and-Digest Balanced** | `63,54` *(z -1,202)* | `62,25` *(z +1,265)* | `73,50` *(z +1,244)* | `33,63` *(z +1,285)* | `0,83` *(z -1,083)* | `8,01` *(z +1,145)* | `0,25` *(z -1,151)* |
| `2` | **Stimulated & Tense** | `84,48` *(z +0,478)* | `35,63` *(z -0,172)* | `44,84` *(z -0,145)* | `13,03` *(z -0,265)* | `2,13` *(z -0,117)* | `6,30` *(z -0,024)* | `2,74` *(z +0,808)* |
| `3` | **Exhausted & Depleted** | `78,88` *(z +0,029)* | `24,13` *(z -0,793)* | `28,33` *(z -0,945)* | `5,47` *(z -0,834)* | `2,94` *(z +0,485)* | `4,39` *(z -1,337)* | `1,85` *(z +0,110)* |

### 5.2 Random Forest Stress Predictor
- **Konfigurasi:** `RandomForestRegressor(n_estimators=200, max_depth=10, min_samples_leaf=5, random_state=42)` dengan `StandardScaler` + `OneHotEncoder(handle_unknown="ignore")` pada 8 fitur (`rf_preprocessor.joblib`, `rf_stress.joblib`). Parameter `min_samples_leaf=5` menjaga kurva respons *What-If Recovery Simulator* tetap halus.

| Evaluasi | $R^2$ | MAE (skala 0–100) | RMSE |
| :--- | :--- | :--- | :--- |
| **Test Split 20% (`n = 3.300`)** | **`0,9588`** | **`4,77`** | **`6,11`** |
| **5-Fold Cross Validation (Train 80%)** | **`0,9585 ± 0,0013`** | **`4,72`** | — |
| **Baseline `LinearRegression` (Test 20%)** | `0,9401` | `5,81` | — |
| **External Unseen SWELL Test (`n = 3.300`)** | **`0,9611`** | **`4,59`** | — |

Random Forest mengungguli baseline linear (`MAE 4,77` vs `5,81` poin) karena menangkap hubungan non-linear antar fitur HRV dan konteks aktivitas.

- **Permutation Importance (Kontribusi Fitur):**
  1. `lf_hf_ratio`: `0,6707`
  2. `rmssd_ms`: `0,1364`
  3. `activity_context`: `0,1004`
  4. `sleep_hours`: `0,0721`
  5. `heart_rate_bpm`: `0,0301`
  6. `caffeine_cups`: `0,0011`
  7. `sdnn_ms`: `0,0006`
  8. `pnn50_pct`: `0,0003`

### 5.3 Verifikasi Sanity Check Otomatis
- **Monotonic Recovery Check** (`RMSSD +20 ms`, `HR -15 bpm`, `LF/HF -1,5`, `tidur 5 → 7,5 jam`): `delta_score = -47,5` (**lolos**, skor stres turun signifikan).
- **Skenario `Pasca Olahraga` (`HR = 136 bpm`):** `stress_score = 27,0`, `risk_level = Low` (tidak memicu *false alarm*).
- **3 Preset Demo:**
  - *Mahasiswa Begadang (Fight-or-Flight)* → `stress_score = 95,0`, Profil `Fight-or-Flight Overload`, Risk `Severe`
  - *Pekerja Tertekan Deadline* → `stress_score = 47,3`, Profil `Stimulated & Tense`, Risk `Moderate`
  - *Kondisi Rileks (Rest-and-Digest)* → `stress_score = 11,3`, Profil `Rest-and-Digest Balanced`, Risk `Low`

---

## 6. Aturan Deterministik & Keselamatan (`ml_service.py`)

Untuk memastikan keterjelasan dan keamanan klinis, output model digabung dengan aturan eksplisit berikut:

1. **Keseimbangan Simpatetik vs Parasimpatetik:**
   $$\text{sympathetic\_pct} = \text{round}\left(\text{clip}\left(100 \cdot \left[0{,}65 \cdot \frac{\text{LF/HF}}{1 + \text{LF/HF}} + 0{,}35 \cdot \left(1 - \frac{\min(\text{RMSSD}, 80)}{80}\right)\right],\ 15,\ 85\right)\right)$$
   $$\text{parasympathetic\_pct} = 100 - \text{sympathetic\_pct}$$
2. **Tingkat Risiko (`risk_level`):** `Low` (`< 30`), `Moderate` (`30–59,9`), `High` (`60–79,9`), `Severe` (`≥ 80`).
3. **Konteks `Pasca Olahraga` & Override Keselamatan:**
   - Jika `activity_context == "Pasca Olahraga"`, tingkat risiko `Severe` diturunkan menjadi `High`.
   - Jika **bukan** `Pasca Olahraga`, kondisi (`activity_context == "Istirahat"` dan `HR ≥ 115 bpm`) **atau** (`RMSSD < 15 ms` dan `tidur < 4,5 jam`) otomatis dinaikkan minimal menjadi `High`.
4. **Kartu Bantuan Profesional (`show_professional_help = true`):** aktif apabila `risk_level == "Severe"`, **atau** (`activity_context != "Pasca Olahraga"` dan (`HR ≥ 120 bpm` atau `HR < 45 bpm`)), **atau** `irregular_rhythm_flag == true`. Tampilan menggunakan bahasa suportif yang tenang tanpa label penyakit.
5. **Radar Otonom (4 dimensi, 0–100):** `vagal_tone`, `autonomic_balance`, `cardiac_calm`, dan `recovery_readiness` dihitung deterministik dari `RMSSD`, `LF/HF`, jarak `HR` dari `55–75 bpm`, `SDNN`, dan jarak tidur dari `7–9 jam`.

---

## 7. Keterbatasan, Bias & Pertimbangan Etika

- **Keterbatasan Sinyal rPPG Webcam:** Akurasi pembacaan bergantung pada pencahayaan merata, stabilitas wajah, dan *frame rate* kamera (minimal ~24–30 fps). Kondisi redup atau gerak kepala berlebih menurunkan `SQI` dan dapat mengganggu IBI; sistem mengarahkan pengguna mengulang scan atau memakai Simulasi Sinyal Demo bila `SQI < 45%`.
- **Estimasi Jendela Ultra-Pendek:** Durasi 20 detik optimal untuk estimasi denyut rata-rata dan `RMSSD`, tetapi memiliki varians lebih besar untuk spektrum frekuensi rendah (`LF/HF`) dibanding perekaman EKG 5 menit.
- **Sifat Dataset Hibrida:** Fitur gaya hidup (`sleep_hours`, `caffeine_cups`, `activity_context`) tidak berasal dari pencatatan SWELL asli, melainkan disintesis secara berkorelasi dengan metrik otonom. Oleh karena itu, model memetakan pola kebugaran umum dan tidak boleh diperlakukan sebagai penilaian klinis individual.
- **Tanpa *Dark Pattern*:** Tidak ada klaim diagnosis medis, saran obat, notifikasi panik, ataupun hukuman streak.
