# Model Card — CardiaEdge PulseCam rPPG & Autonomic Stress Engine

Dokumen ini merangkum arsitektur sinyal rPPG, asal dataset HRV, metodologi kalibrasi, hasil evaluasi model Machine Learning, serta batasan etis dan teknis **CardiaEdge** berdasarkan artefak nyata di [`apps/api/app/models/metrics.json`](../apps/api/app/models/metrics.json), [`apps/api/app/models/profile_map.json`](../apps/api/app/models/profile_map.json), [`ml/train_model.py`](../ml/train_model.py), dan [`apps/api/app/services/ml_service.py`](../apps/api/app/services/ml_service.py).

---

## 1. Identitas & Tujuan Penggunaan

| Atribut | Nilai |
| :--- | :--- |
| **Nama Sistem** | CardiaEdge Autonomic Stress & Profile Engine |
| **Versi Model** | `2026-12-13` (`random_state = 42`) |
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
  - Dari `swell_train.csv`, diambil sampel terstratifikasi seimbang `5.000` baris per kondisi (`15.000` baris), **di-split terstratifikasi 80:20 terlebih dahulu** (`12.000` train mentah vs `3.000` test mentah, `random_state=42`), baru kuantil kalibrasi (`fit_calibration_refs`) dihitung **hanya dari 80% train mentah** agar 100% bebas *preprocessing leakage* ke data uji internal maupun eksternal. Setelah ditambah skenario `Pasca Olahraga`:
    - **Train (80%):** `13.200` baris (`12.000` SWELL + `1.200` Pasca Olahraga)
    - **Test (20%):** `3.300` baris (`3.000` SWELL + `300` Pasca Olahraga)
  - **External Unseen Test:** dari `swell_test.csv` yang terpisah penuh, diambil `1.000` baris per kondisi (`3.000` baris) ditambah `300` baris `Pasca Olahraga` → total **`3.300` baris** (dikalibrasi memakai kuantil dari 80% train mentah).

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
| `heart_rate_bpm` | float | `40 – 180` | `47,9` | `158,0` | Denyut jantung (BPM) |
| `rmssd_ms` | float | `5 – 150` | `6,0` | `134,4` | Variabilitas antar-detak berurutan (ms) |
| `sdnn_ms` | float | `8 – 180` | `10,5` | `145,9` | Standar deviasi interval NN (ms) |
| `pnn50_pct` | float | `0 – 80` | `0,0` | `69,9` | Persentase selisih IBI > 50 ms (%) |
| `lf_hf_ratio` | float | `0,2 – 8,0` | `0,25` | `6,65` | Rasio daya Low/High Frequency |
| `sleep_hours` | float | `2 – 12` | `2,5` | `10,5` | Durasi tidur malam terakhir (jam) |
| `caffeine_cups` | int | `0 – 8` | `0,0` | `8,0` | Asupan kafein hari ini (cangkir) |
| `activity_context` | enum | 5 kategori | — | — | `Istirahat`, `Kerja/Belajar`, `Setelah Kafein`, `Kurang Tidur`, `Pasca Olahraga` |

---

## 5. Hasil Evaluasi Model (`metrics.json` & `profile_map.json`)

### 5.1 K-Means Autonomic Profile Clustering (`k = 4`)
- **Fitur:** 7 fitur numerik (tanpa `activity_context`), distandarisasi dengan `StandardScaler` (`cluster_scaler.joblib`), dilatih pada subset non-olahraga agar HR tinggi pasca olahraga tidak membajak klaster *Fight-or-Flight*.
- **Pemilihan `k = 4` (K-Sweep pada data latih):**

| $k$ | Inertia | Silhouette Score |
| :--- | :--- | :--- |
| `2` | `29751,1` | `0,5727` |
| `3` | `22279,3` | `0,3987` |
| **`4` (Dipilih)** | **`17730,5`** | **`0,4265`** *(uji: `0,4263`)* |
| `5` | `15362,3` | `0,3511` |
| `6` | `13352,8` | `0,3261` |
| `7` | `12120,4` | `0,3178` |
| `8` | `11404,6` | `0,3108` |

`k = 4` dipilih karena memberikan *silhouette score* lebih tinggi daripada `k = 3` dan `k = 5..8` sekaligus memetakan 4 fenotipe otonom yang bermakna secara klinis.

- **Pemetaan 4 Klaster & Centroid Aktual (`profile_map.json`):**

| ID | Profil Otonom | HR (bpm) | RMSSD (ms) | SDNN (ms) | pNN50 (%) | LF/HF | Tidur (jam) | Kafein |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0` | **Rest-and-Digest Balanced** | `63,51` *(z -1,197)* | `73,31` *(z +1,268)* | `78,55` *(z +1,232)* | `36,37` *(z +1,265)* | `0,83` *(z -1,087)* | `8,00` *(z +1,152)* | `0,35` *(z -0,962)* |
| `1` | **Fight-or-Flight Overload** | `95,38` *(z +1,331)* | `17,46` *(z -1,009)* | `27,07` *(z -0,948)* | `3,37` *(z -0,933)* | `4,48` *(z +1,639)* | `5,38` *(z -0,646)* | `3,31` *(z +0,686)* |
| `2` | **Stimulated & Tense** | `84,20` *(z +0,445)* | `35,49` *(z -0,274)* | `45,11` *(z -0,184)* | `13,11` *(z -0,285)* | `2,13` *(z -0,118)* | `6,30` *(z -0,018)* | `3,19` *(z +0,622)* |
| `3` | **Exhausted & Depleted** | `78,86` *(z +0,021)* | `24,10` *(z -0,738)* | `28,50` *(z -0,887)* | `5,55` *(z -0,788)* | `2,92` *(z +0,471)* | `4,41` *(z -1,316)* | `1,99` *(z -0,052)* |

### 5.2 Random Forest Stress Predictor
- **Konfigurasi:** `RandomForestRegressor(n_estimators=200, max_depth=10, min_samples_leaf=5, random_state=42)` dengan `StandardScaler` + `OneHotEncoder(handle_unknown="ignore")` pada 8 fitur (`rf_preprocessor.joblib`, `rf_stress.joblib`). Parameter `min_samples_leaf=5` menjaga kurva respons *What-If Recovery Simulator* tetap halus dan mencegah overfitting.

| Evaluasi | $R^2$ | MAE (skala 0–100) | RMSE |
| :--- | :--- | :--- | :--- |
| **Train Split 80% (`n = 13.200`)** | `0,9702` | `4,06` | — |
| **Test Split 20% (`n = 3.300`)** | **`0,9634`** | **`4,61`** | **`5,96`** |
| **5-Fold Cross Validation (Train 80%)** | **`0,9603 ± 0,0018`** | **`4,69`** | — |
| **Baseline `LinearRegression` (Test 20%)** | `0,9403` | `6,07` | — |
| **External Unseen SWELL Test (`n = 3.300`)** | **`0,9616`** | **`4,64`** | — |

Selisih Train vs Test sangat kecil ($\Delta R^2 = 0{,}0068$, $\Delta \text{MAE} = 0{,}55$ poin) tanpa indikasi overfitting, dan Random Forest mengungguli baseline linear (`MAE 4,61` vs `6,07` poin) karena menangkap hubungan non-linear antar fitur HRV dan konteks aktivitas.

- **Permutation Importance (Kontribusi Fitur):**
  1. `lf_hf_ratio`: `0,6629`
  2. `activity_context`: `0,1106`
  3. `rmssd_ms`: `0,1007`
  4. `sleep_hours`: `0,0585`
  5. `heart_rate_bpm`: `0,0212`
  6. `caffeine_cups`: `0,0096`
  7. `sdnn_ms`: `0,0004`
  8. `pnn50_pct`: `0,0004`

### 5.3 Verifikasi Sanity Check Otomatis
- **Monotonic Recovery Check** (`RMSSD +20 ms`, `HR -15 bpm`, `LF/HF -1,5`, `tidur 5 → 7,5 jam`): `delta_score = -54,5` (**lolos**, skor stres turun signifikan).
- **Caffeine Sensitivity Check** (`kafein 6 → 0 cangkir`): `delta_score = -8,2` (**lolos**).
- **Skenario `Pasca Olahraga` (`HR = 136 bpm`):** `stress_score = 26,9`, `risk_level = Low` (tidak memicu *false alarm*).
- **3 Preset Demo:**
  - *Mahasiswa Begadang (Fight-or-Flight)* → `stress_score = 96,1`, Profil `Fight-or-Flight Overload`, Risk `Severe`
  - *Pekerja Tertekan Deadline* → `stress_score = 48,5`, Profil `Stimulated & Tense`, Risk `Moderate`
  - *Kondisi Rileks (Rest-and-Digest)* → `stress_score = 11,7`, Profil `Rest-and-Digest Balanced`, Risk `Low`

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
