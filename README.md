# CardiaEdge — Contactless PulseCam rPPG & Autonomic Stress Scanner

**Web Application Competition Techcomfest 2027 · Sub-Tema 3: Smart Lifestyle & Digital Wellbeing (SDG 3)**

CardiaEdge mengubah kamera laptop atau ponsel biasa menjadi pemindai denyut jantung (**BPM**), variabilitas detak jantung (**HRV**), dan keseimbangan saraf otonom (**Sympathetic vs Parasympathetic**) secara *contactless* menggunakan Remote Photoplethysmography (**rPPG**) yang berjalan 100% di browser.

> **Disclaimer Non-Medis:** CardiaEdge adalah alat skrining kebugaran dan kesadaran stres otonom berbasis rPPG kamera, **bukan alat diagnosis medis** atau pengganti EKG klinis.

---

## Arsitektur & Privasi *Zero-Video-Upload*

```mermaid
flowchart LR
  B["Browser Edge AI\nMediaPipe Face Mesh + POS rPPG + Chart.js"] -->|"Hanya angka BPM/HRV/konteks\n(0 KB video diunggah)"| C["Caddy Reverse Proxy\nHTTPS / TLS Otomatis"]
  C -->|"/ai/*"| A["FastAPI (Stateless)\nK-Means + RandomForest + Gemini"]
  C -->|"/*"| W["Next.js App Router\nUI Workspace + Auth/Data Route Handlers"]
  W -->|"SQL Terparameter ($1,$2)"| D[("PostgreSQL 16\nDocker Mandiri")]
```

- **Zero-Video-Upload:** Stream kamera diproses sepenuhnya secara lokal di browser. Tidak ada frame video, foto wajah, atau landmark mentah yang dikirim ke server atau disimpan di database.
- **Autentikasi & Isolasi Data:** Cookie `ce_session` (`httpOnly`, `sameSite=lax`, JWT HS256 `jose`), hashing `bcryptjs` (cost 12), validasi Zod, dan query SQL terparameter yang selalu memfilter `user_id` dari sesi server.

---

## Fitur Utama

1. **One-Page Editorial Landing (`/`):** Penjelasan teknologi rPPG, jaminan privasi lokal, 4 profil otonom, dan audit ilmiah bersumber terverifikasi, dengan dukungan **Mode Malam (Obsidian Deep)**.
2. **Kalibrasi Onboarding Sekali Saja (`/onboarding`):** Setelah registrasi, pengguna mengisi 6 parameter fisiologis dasar (*usia, rata-rata tidur, kafein harian, aktivitas dominan, frekuensi olahraga, tujuan utama*) yang tersimpan di tabel `public.user_profiles` dan otomatis mengkalibrasi sesi scan berikutnya.
3. **PulseCam rPPG Scanner (`/scan`):**
   - MediaPipe `FaceLandmarker` mengunci 3 ROI kulit (dahi & kedua pipi), algoritma **POS (*Plane-Orthogonal-to-Skin*)**, resampling 30 Hz, filter bandpass `0.7–3.5 Hz`, FFT + IBI untuk mengekstrak `BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, dan `SQI`.
   - Monitor gelombang BVP real-time **Chart.js** tanpa re-render React 30fps, **Mode Proyektor**, 3 preset **Simulasi Sinyal Demo** tanpa kamera, serta mode perbandingan **Before vs After** pasca-latihan napas.
4. **Biometric Dashboard & What-If Simulator (`/dashboard`):**
   - Animated Radial Stress Dial, **Live 4-Axis SVG Autonomic Radar**, tren 14 pemindaian terakhir, pemicu utama, cetak ringkasan laporan (`@media print`), dan **What-If Recovery Simulator** real-time.
5. **AI Stress-Down & Recovery Coach (`/recovery`):** Kartu Aksi Seketika (3–5 menit) & protokol regulasi 7 hari (Gemini + fallback statis per profil otonom), check-in harian tanggal lokal perangkat, dan penghitung konsistensi suportif.
6. **Studio Napas & Biofeedback (`/breathe`):** Pacer 3-lapis beranimasi untuk *Cyclic Sighing*, *Box Breathing 4-4-4-4*, dan *Relaksasi 4-7-8* dengan audio Web Audio opsional, pemantau nadi live, dan tombol langsung untuk menguji dampak latihan (*Before vs After*).
7. **Privasi & Pengaturan (`/settings`):** Toggle Mode Malam, toggle panduan ROI, edit profil kalibrasi fisiologis, hapus semua data (`DELETE /api/data/me/data`), dan hapus akun permanen (`DELETE /api/data/me`).

---

## Evaluasi Model Machine Learning (Aktual dari `metrics.json`)

| Komponen | Detail / Metrik | Nilai Aktual |
| :--- | :--- | :--- |
| **Dataset** | SWELL-KW HRV (terkalibrasi skala normatif rPPG 20 dtk ESC/NASPE) | 13.200 train · 3.300 test · 3.300 external unseen |
| **Klastering Profil** | K-Means (`k=4`, 7 fitur numerik terstandarisasi) | Silhouette Score (test): **0.4789** |
| **Prediksi Stress Score** | RandomForestRegressor (`n_estimators=200, max_depth=10, min_samples_leaf=5`) | Test $R^2$: **0.9588** · MAE: **4.77** · RMSE: **6.11** |
| **5-Fold Cross Validation** | Konsistensi lintas lipatan | CV $R^2$: **0.9585 ± 0.0013** · CV MAE: **4.72** |
| **Baseline Perbandingan** | LinearRegression | Test $R^2$: **0.9401** · MAE: **5.81** |
| **External Unseen Test** | Generalisasi di luar split utama | $R^2$: **0.9611** · MAE: **4.59** |
| **Sanity Check Monotonik** | Peningkatan RMSSD + penurunan HR | Delta skor: **-47.5** (Lulus) |

Detail lengkap tersedia di [docs/model_card.md](./docs/model_card.md).

---

## Cara Menjalankan (Docker Compose)

1. Salin berkas environment dan isi `AUTH_SECRET` serta `GEMINI_API_KEY` (opsional; fallback statis otomatis aktif jika kosong):
   ```bash
   cp .env.example .env
   ```
2. Bangun dan jalankan seluruh layanan (`db`, `api`, `web`, `caddy`):
   ```bash
   docker compose up -d --build
   ```
3. Akses aplikasi melalui browser:
   - Aplikasi Web: `http://localhost`
   - Health Check API ML: `http://localhost/ai/health`

### Menjalankan Pengujian Otomatis
```bash
# Tes unit DSP rPPG (sinyal sintetis 60/72/90 BPM & RMSSD/SDNN)
node --experimental-strip-types --test apps/web/src/lib/rppg/rppg.test.ts

# Tes unit streak tanggal lokal
npm --prefix apps/web test

# Lint & Production Build Web
npm --prefix apps/web run lint && npm --prefix apps/web run build

# Tes backend FastAPI
pytest apps/api/tests
```

---

## Struktur Monorepo & Dokumentasi Terkait
- `apps/web/` — Next.js App Router, Edge rPPG Engine (`src/lib/rppg/`), Auth & Data Route Handlers (`src/app/api/`).
- `apps/api/` — FastAPI stateless (inferensi ML + Gemini + fallback protokol).
- `ml/` — Script pelatihan & notebook evaluasi model HRV.
- `docker/postgres/init.sql` — Skema PostgreSQL 16 idempoten (`users`, `user_profiles`, `scans`, `recovery_plans`, `daily_logs`).
- Panduan lengkap: [rancangan.md](./rancangan.md), [DESIGN.md](./DESIGN.md), [docs/model_card.md](./docs/model_card.md), dan [docs/user_testing.md](./docs/user_testing.md).
