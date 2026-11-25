# Audit Dataset & Pemetaan Kolom HRV (`ml/column_mapping.md`)

Dokumen ini adalah hasil audit **Step 1A** terhadap dataset yang tersimpan di `ml/dataset/` sebelum menulis kode training (`train_model.py`).

---

## 1. Identitas & Ringkasan Dataset di `ml/dataset/`

- **Sumber:** SWELL Heart Rate Variability (HRV) Dataset (`qiriro/swell-heart-rate-variability-hrv`, berasal dari eksperimen **SWELL-KW**, Radboud University — 25 partisipan, Koldijk et al. 2014/2018 & Nkurikiyeyezu et al. 2020).
- **File lokal:**
  - `ml/dataset/swell_train.csv` — **369.289 baris**, **36 kolom**, **0 missing values**.
  - `ml/dataset/swell_test.csv` — **41.033 baris**, **36 kolom**, **0 missing values**.
- **Distribusi Kelas `condition` (`swell_train.csv`):**
  - `no stress`: 200.082 (54,18%)
  - `interruption`: 105.150 (28,47%)
  - `time pressure`: 64.057 (17,35%)

---

## 2. Hasil Audit Statistik Nyata per Kondisi (`swell_train.csv`, sampel 20% teratur, n = 73.858)

| Kolom SWELL | `no stress` (p5 / med / p95) | `interruption` (p5 / med / p95) | `time pressure` (p5 / med / p95) | Rentang Global (`train`) |
| :--- | :--- | :--- | :--- | :--- |
| `HR` (bpm) | 61,04 / **76,39** / 94,00 | 56,48 / **74,41** / 83,71 | 53,80 / **67,09** / 82,43 | 48,74 – 113,75 |
| `RMSSD` (ms) | 9,03 / **13,59** / 21,40 | 9,35 / **15,67** / 23,77 | 9,48 / **15,09** / 20,59 | 5,53 – 26,63 |
| `SDRR` (ms) | 43,11 / **76,47** / 294,48 | 45,85 / **82,92** / 297,42 | 51,49 / **106,61** / 293,78 | 27,23 – 563,49 |
| `pNN50` (%) | 0,00 / **0,40** / 2,60 | 0,00 / **0,73** / 3,33 | 0,00 / **0,60** / 3,07 | 0,00 – 5,47 |
| `LF_HF` | 6,59 / **24,33** / 255,28 | 7,74 / **31,07** / 579,09 | 12,22 / **53,86** / 1098,33 | 2,32 – 7796,44 |
| `HF_NU` | 0,39 / **3,95** / 13,18 | 0,17 / **3,12** / 11,44 | 0,09 / **1,82** / 7,56 | — |

### Temuan Kritis (*Domain & Distribution Shift*)
1. **Sinyal frekuensi `LF_HF` dan `HF_NU` konsisten dengan teori otonom:** saat stres meningkat (`no stress` → `interruption` → `time pressure`), median **`LF_HF` melonjak tajam** (`24,33 → 31,07 → 53,86`) dan **`HF_NU` (aktivitas parasimpatetik) turun** (`3,95 → 3,12 → 1,82`).
2. **Skala absolut SWELL berbeda jauh dari rentang normatif rPPG 20 detik:**
   - `RMSSD` di SWELL terkunci sempit di **5,5–26,6 ms** dan `pNN50` di **0–5,5%**, padahal pada populasi dewasa muda sehat (Task Force ESC/NASPE; Shaffer & Ginsberg 2017) `RMSSD` istirahat lazim berada di **20–85 ms** dan `pNN50` di **5–45%**.
   - `LF_HF` di SWELL berkisar **2,3–7.796** akibat pembagi `HF` yang sangat kecil pada *sliding window* 5 menit, sedangkan rentang input CardiaEdge adalah **0,2–8,0**.
   - Karena perbedaan antar-individu dan urutan sesi eksperimen kantor SWELL, median `HR` pada `time pressure` (67 bpm) justru lebih rendah dari `no stress` (76 bpm).
   - SWELL juga tidak memiliki kolom konteks gaya hidup (`sleep_hours`, `caffeine_cups`, `activity_context`).

> **Implikasi:** Jika `train_model.py` melatih model mentah-mentah langsung di atas angka absolut `swell_train.csv`, model akan mengalami *out-of-distribution* pada pengguna kamera PulseCam (mis. `RMSSD = 58 ms`, `LF/HF = 0.8`) dan **gagal pada sanity check fisiologis** (`RMSSD +20 ms, HR -15 bpm` harus menurunkan skor stres).

---

## 3. Pemetaan 8 Fitur Model CardiaEdge

| Fitur Input (`rancangan.md` §5.2) | Kolom Sumber SWELL | Status | Strategi Kalibrasi & Pemetaan |
| :--- | :--- | :--- | :--- |
| `heart_rate_bpm` (40–180) | `HR` (48,7–113,8) | Ada (butuh koreksi arah stres) | Ambil sebaran dasar HR dari SWELL, perluas ke rentang 48–145 bpm dengan efek kenaikan HR saat stres / kafein / pasca olahraga. |
| `rmssd_ms` (5–150) | `RMSSD` (5,5–26,6) | Ada (skala terkompresi) | Kalibrasi (*quantile/domain mapping*) ke rentang fisiologis normatif 8–110 ms berdasar literatur Shaffer & Ginsberg (2017) sehingga kondisi rileks berada di 40–85 ms dan stres berat di 10–25 ms. |
| `sdnn_ms` (8–180) | `SDRR` (27,2–563,5) | Ada (outlier tinggi) | Kliping outlier > 180 ms dan kalibrasi skala ke 15–140 ms selaras dengan RMSSD dan durasi tidur. |
| `pnn50_pct` (0–80) | `pNN50` (0–5,5) | Ada (skala terkompresi) | Kalibrasi monoton dari distribusi RMSSD & pNN50 agar mencakup rentang nyata 0–65%. |
| `lf_hf_ratio` (0,2–8,0) | `LF_HF` (2,3–7796) / `HF_NU` | Ada (skala ekstrem) | Gunakan peringkat kuantil & transformasi logaritmik `LF_HF` SWELL lalu petakan ke skala klinis **0,3–6,5** (`no stress` ~0,5–1,5; `interruption` ~1,5–2,8; `time pressure` ~2,5–6,0). |
| `sleep_hours` (2–12) | — | Sintesis berkorelasi | Sintesis berbasis kondisi otonom (tidur pendek berkorelasi negatif dengan RMSSD & SDNN dan positif dengan skor stres) + noise Gaussian terkontrol. |
| `caffeine_cups` (0–8) | — | Sintesis berkorelasi | Sintesis berkorelasi positif dengan `heart_rate_bpm` & `lf_hf_ratio` (0–6 cangkir). |
| `activity_context` (5 enum) | `condition` (proksi parsial) | Proksi + sintesis | Petakan kondisi SWELL (`no stress` → `Istirahat` / `Kerja/Belajar`, `interruption`/`time pressure` → `Kerja/Belajar` / `Kurang Tidur` / `Setelah Kafein`) serta tambahkan sampel realistis `Pasca Olahraga` (BPM tinggi 110–155, namun stres psikologis rendah–sedang). |

---

## 4. Rekomendasi Strategi Label `stress_score` (Siap Step 1B)

**Rekomendasi: Strategi Hibrida Terkalibrasi (SWELL-Anchored + Normatif Task Force ESC/NASPE)**
- **Dasar Empiris dari SWELL:** Gunakan `swell_train.csv` (mis. sampel terstratifikasi 30.000 baris seimbang dari 369.289 baris) sebagai jangkar distribusi dan bukti arah perubahan `LF_HF` & `HF_NU` antar kondisi (`no stress` → `interruption` → `time pressure`), lalu **kalibrasi skala HRV** ke rentang fisiologis normatif agar cocok 100% dengan output kamera rPPG 20 detik.
- **Formulasi Target `stress_score` (0–100, bebas *data leakage*):**
  1. Bentuk skor awal dari **label kondisi SWELL (`condition`)** + **indeks beban otonom laten** (yang memiliki komponen stokastik/individual dari baseline subjek & beban kerja, **bukan** sekadar kombinasi linear langsung dari 8 fitur input) sehingga Random Forest mempelajari pola non-linier nyata tanpa $R^2$ palsu $\approx 0{,}99$.
  2. Terapkan penalti wajar untuk konteks `Pasca Olahraga` agar detak jantung tinggi setelah olahraga tidak dikelompokkan sebagai *Severe Fight-or-Flight*.
  3. Verifikasi di `ml/notebook.ipynb`: cek matriks korelasi, kurva *elbow/silhouette* ($k=2..8$), dan pastikan **sanity check** (`rmssd_ms +20`, `lf_hf_ratio -1.5`, `sleep_hours 5→7.5` menurunkan `stress_score`, serta 3 preset demo menghasilkan profil & risiko sesuai harapan).
