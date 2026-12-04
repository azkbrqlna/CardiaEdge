# Rancangan Lengkap Aplikasi Web: CardiaEdge — PulseCam rPPG Scanner (Tim 3 Orang, PostgreSQL + Docker + VPS)

> **Kompetisi:** Web Application Competition Techcomfest 2027
> **Tema:** *Champions of the Deep: Pioneer of Ultimate Tech Core* — **Sub-Tema 3:** *Smart Lifestyle & Digital Wellbeing* (SDG 3)
> **Format Tim:** 3 orang (A1 AI/ML HRV & Infra · A2 Frontend UI/UX & Edge rPPG · A3 Data/Auth/Dashboard/Coach)
> **Batas Pengumpulan:** 18 Desember 2026, 23.59 WIB (target internal 17 Des malam)

---

## 1. Ringkasan Eksekutif & Solusi

### Permasalahan Nyata
Untuk memantau denyut jantung (**Heart Rate / BPM**) dan variabilitas detak jantung (**Heart Rate Variability / HRV**) guna mendeteksi stres otonom kronis atau pola ritme jantung yang perlu perhatian sejak dini, masyarakat harus membeli *smartwatch* atau *fitness band* seharga jutaan rupiah. Mahasiswa dan masyarakat berpenghasilan menengah ke bawah yang tidak memiliki perangkat wearable sering tidak menyadari tubuhnya terus berada dalam mode *Fight-or-Flight* berkepanjangan.

### Solusi: **CardiaEdge** (*Zero-Hardware Contactless Vital Signs & Autonomic Stress Scanner*)
Aplikasi web berbasis **Edge Computer Vision (rPPG)** + **Machine Learning** + **Generative AI** yang mengubah kamera laptop/ponsel biasa menjadi pemindai kardiovaskular & keseimbangan saraf otonom tanpa menyentuh perangkat apa pun:
1. **PulseCam rPPG Engine (100% Lokal di Browser):** Menggunakan **MediaPipe Face Mesh** untuk mengunci area dahi dan kedua pipi per milidetik, serta **OpenCV.js / POS (*Plane-Orthogonal-to-Skin*) DSP** untuk membaca perubahan mikroskopis rona warna darah kapiler wajah selama **20 detik**.
2. **Monitor Gelombang Nadi Real-Time:** Menggambar kurva denyut nadi (*Blood Volume Pulse*) secara live layaknya monitor EKG/PPG rumah sakit memakai **Chart.js** dengan buffer streaming waktu-nyata, lengkap dengan **Signal Quality Index (SQI)**.
3. **Autonomic Stress & ML Analyzer:** Mengekstrak `BPM`, `RMSSD`, `SDNN`, `pNN50`, dan rasio `LF/HF` untuk memprediksi **Autonomic Stress Score (0–100)** (Random Forest), mengelompokkan ke **4 Profil Otonom** (K-Means), dan menghitung keseimbangan **Simpatetik (*Fight-or-Flight*) vs Parasimpatetik (*Rest-and-Digest*)**.
4. **Protokol Pemulihan Seketika & Coach 7 Hari:** Gemini AI (+ fallback statis) menyusun teknik pernapasan penurunan stres 3–5 menit (*Cyclic Sighing* / *4-7-8*) yang dapat langsung dipandu di **Breathing & Biofeedback Studio** serta dipantau lewat check-in harian.

### Positioning, Privasi & Batasan (wajib dikomunikasikan jujur)
- **Zero-Video-Upload:** Citra/video wajah tidak pernah meninggalkan browser; server hanya menerima angka metrik teragregasi (`BPM`, `RMSSD`, `SDNN`, dll.).
- **Alat Skrining Kebugaran & Kesadaran Stres, Bukan Diagnosis Medis:** Bukan pengganti EKG klinis atau diagnosis dokter. Hasil berisiko tinggi atau pola denyut istirahat tidak biasa mengarahkan pengguna ke tenaga medis secara tenang dan suportif.

### Narasi & Desain
Metafora *"membaca ritme terdalam di balik denyut nadimu"* (*Champions of the Deep*). Tampilan mengikuti **`DESIGN.md` v3.1** (Dual-Surface): Landing `/` bergaya **Editorial Deep Teal & Mint** (`#004B47`, `#DDEEEC`, `#FF5A52`), sedangkan halaman aplikasi memakai palet **Kertas Udang (`#D4C3A3`) + Botanical Pine (`#184635`) + Terracotta (`#B3482C`)** dan mode gelap **Obsidian Deep (`#0E1013`)**.

---

## 2. Arsitektur Sistem & Tech Stack

### 2.1 Diagram Arsitektur
```mermaid
flowchart LR
  subgraph BR["Browser (100% Edge Privacy)"]
    CAM["Webcam 30fps"] --> MP["MediaPipe Face Mesh\n(ROI Dahi & Pipi)"]
    MP --> DSP["OpenCV.js / POS rPPG DSP\nBandpass 0.7-3.5 Hz + HRV"]
    DSP --> CJS["Chart.js Live PPG Monitor"]
  end
  BR -->|"Hanya angka BPM/HRV\n(HTTPS)"| C["Caddy: TLS + reverse proxy"]
  C -->|"/ai/*"| API["api: FastAPI (stateless)\nML HRV joblib + Gemini"]
  C -->|"/*"| WEB["web: Next.js\nUI + Route Handlers"]
  WEB -->|"SQL terparameter"| DB[("db: PostgreSQL 16")]
  API -.->|"HTTPS"| G["Gemini API"]
```

### 2.2 Tanggung Jawab Tiap Layanan
| Layanan | Tugas | Menyentuh DB? | Menerima Video? |
| :--- | :--- | :--- | :--- |
| `Browser` (Edge) | Face Mesh ROI, rPPG POS DSP, Live Chart.js PPG, tema & preferensi ROI lokal | Tidak | Ya (lokal saja, tidak disimpan) |
| `api` (FastAPI) | `/analyze`, `/simulate`, `/generate-plan`, `/health` | Tidak | Tidak (stateless) |
| `web` (Next.js) | Halaman UI + `/api/auth/*` + `/api/data/*` | Ya (`pg`) | Tidak |
| `db` (PostgreSQL) | Penyimpanan `users, scans, recovery_plans, daily_logs` | — | — |
| `caddy` | TLS otomatis (**wajib HTTPS agar kamera aktif**), routing `/ai/*` → api, selainnya → web | Tidak | — |

### 2.3 Tech Stack
- **Web & Edge rPPG:** Next.js (App Router) + TypeScript strict + Tailwind CSS + Lucide + Lenis (landing smooth scroll) + `@mediapipe/tasks-vision` + `@techstark/opencv-js` *(atau TypedArray DSP)* + `chart.js` *(serta `recharts` terpasang di `package.json`)*; server: `pg`, `bcryptjs`, `jose`, `zod`.
- **API/ML:** Python 3.11, FastAPI, Pydantic v2, scikit-learn, joblib, numpy, `google-genai`.
- **Infra:** Docker Compose, PostgreSQL 16, Caddy 2, VPS Linux.

### 2.4 Autentikasi & Penyimpanan Pengguna (Wajib Login)
| Mode | Penyimpanan | Fitur |
| :--- | :--- | :--- |
| **User** (wajib login) | PostgreSQL via `/api/data/*` | Seluruh fitur aplikasi (`/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`) + riwayat scan & tren HRV tersimpan di akun pengguna |

Seluruh halaman aplikasi dilindungi oleh autentikasi cookie sesi `ce_session` (proxy server + guard klien). Tidak ada mode Tamu (*Guest*); `StorageAdapter` (`lib/storage.ts`) memakai `remoteStorage` ke PostgreSQL, sedangkan `localStorage` hanya menyimpan preferensi UI (`theme` & `show-roi`).

---

## 3. Daftar Fitur & Acceptance Criteria

### A. MVP (Wajib Selesai Lebih Dulu)

**F1. Landing Page (`/`)** *(A2)*
- Pinned hero gradien Deep Teal + Venn circles + `LandingNavbar` adaptif sesuai `DESIGN.md` §1; sekuens Cara Kerja, Privasi Tanpa Kompromi, 4 Pilar Utama, Tabel **4 Profil Otonom**, **Audit Ilmiah** (`CARDIA_SOURCES`), CTA **"Mulai scan 20 detik"**.
- ✅ CTA mengarahkan ke `/scan` (otomatis diarahkan ke `/auth?next=/scan` bila belum login).
- ✅ Warm-up `GET /health` berjalan di latar belakang; tidak memblokir render.
- ✅ Footer memuat disclaimer non-diagnosis, jaminan *Zero-Video-Upload*, kredit aset visual (`PHOTO_CREDITS`), dan catatan kompetisi.
- ✅ Hero & seluruh animasi scroll-linked/Lenis lolos kontras dan statis saat `prefers-reduced-motion`.

**F2. Auth Wajib (`/auth`)** *(A3)*
- Daftar (email, kata sandi ≥ 8 karakter, nama), Masuk, Keluar. Seluruh halaman aplikasi (`/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`) mewajibkan login terlebih dahulu.
- ✅ Email dinormalisasi huruf kecil; email ganda → `409 EMAIL_TAKEN`.
- ✅ Gagal login → pesan generik "Email atau kata sandi salah" (`401`).
- ✅ Parameter `?next=` hanya menerima path internal (cegah *open redirect*).

**F3. PulseCam Contactless rPPG Scanner (`/scan`)** *(A2)*
- Pratinjau konteks singkat opsional (`sleep_hours`, `caffeine_cups`, `activity_context`).
- Tombol **"Mulai Scan Kamera (20 Detik)"** dan bilah **"Simulasi Sinyal Demo"** (3 preset fisiologis untuk perangkat tanpa webcam / pengujian cepat).
- ✅ **MediaPipe Face Mesh** mengunci ROI dahi & pipi secara live (overlay halus bisa dimatikan).
- ✅ **OpenCV.js / POS DSP** mengekstrak kurva BVP & menggambar grafik **Chart.js** real-time (ada tombol **Mode Proyektor** untuk presentasi panggung).
- ✅ Indikator **SQI (Signal Quality Index)** memandu pencahayaan & ketenangan kepala secara real-time.
- ✅ Setelah 20 detik (atau selesai simulasi), menghitung `BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, mengirim ke `POST /ai/api/v1/analyze`, menyimpan hasil, mematikan kamera (`track.stop()`), dan redirect ke `/dashboard`.
- ✅ Penolakan izin kamera / kamera tidak ditemukan → pesan ramah + tawaran 1 klik ke "Simulasi Sinyal Demo".

**F4. Autonomic Stress & ML Analyzer (`/api/v1/analyze`)** *(A1)*
- Output: profil otonom (K-Means), `stress_score` 0–100 (Random Forest), `sympathetic_pct` vs `parasympathetic_pct`, `risk_level`, `radar_metrics`, `top_triggers`, `irregular_rhythm_notice`, `show_professional_help`, `disclaimer`.
- ✅ Deterministik untuk input identik; sesuai rumus §5.

**F5. Biometric Dashboard (`/dashboard`)** *(A3)*
- Kartu Profil Otonom, `StressGauge` (0–100), `AutonomicBalanceBar` (Simpatetik vs Parasimpatetik), Grid Metrik HRV (`BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`), Radar Otonom, Top Triggers, Grafik Tren 14 Hari (`Chart.js`), What-If Recovery Simulator, `DisclaimerBanner`, `ProfessionalHelpCard` (kondisional), tombol "Scan Ulang".
- ✅ Tanpa scan → *empty state* dengan CTA ke `/scan`.
- ✅ Grafik memiliki alternatif teks (`sr-only`).

**F6. AI Stress-Down & Recovery Coach (`/recovery`)** *(A3 UI, A1 API)*
- ✅ Membuka `/recovery`: jika rencana untuk scan terbaru sudah ada → tampilkan; jika belum → panggil `generate-plan` **sekali**, simpan, tampilkan.
- ✅ Menampilkan **Kartu Aksi Seketika (3–5 Menit)** (mis. *Cyclic Sighing* + tombol langsung ke `/breathe`) dan **Rencana Regulasi Otonom 7 Hari**.
- ✅ Lencana sumber: "Dibuat oleh AI" (`gemini`) atau "Protokol standar" (`fallback`).
- ✅ Gemini gagal → tetap tampil protokol fallback (HTTP 200), tanpa pesan error menakutkan.

**F7. Daily Morning Check-in & Streak** *(A3)*
- Form: mood 1–5, jam tidur semalam, catatan singkat (≤ 500 karakter) + otomatis terisi dari scan pagi jika baru memindai + centang misi hari ini.
- ✅ Tanggal = **tanggal lokal perangkat** (`lib/date.ts`).
- ✅ Satu log per hari (upsert). Streak tanpa *shaming*.

**F8. Pengaturan & Privasi (`/settings`)** *(A2 UI, A3 endpoint)*
- ✅ Toggle Mode Malam, toggle tampilkan overlay ROI Face Mesh saat scan, info akun & tombol Keluar, tombol "Hapus semua data saya" & "Hapus akun" dengan dialog konfirmasi.

### B. Nilai Plus
**F9. What-If Recovery Simulator** *(A3)* — slider: target `sleep_hours`, `caffeine_cups`, peningkatan `rmssd_ms`, perubahan `heart_rate_bpm`.
- ✅ Rentang slider = `INPUT_RANGES` (sesuai data latih); debounce 250 ms + `AbortController`; diumumkan lewat `aria-live`.

**F10. Guided Breathing & Live Biofeedback Studio (`/breathe`)** *(A2)*
- Pilihan teknik berbasis bukti: **Cyclic Sighing** (2 tarik napas + hembus panjang, terbukti efektif menurunkan ketegangan otonom), **Box Breathing (4-4-4-4)**, **4-7-8**.
- ✅ Timer berbasis timestamp `performance.now()`.
- ✅ Toggle opsional **"Pantau Nadi Live"**: mengaktifkan PulseCam mini di sudut layar agar pengguna melihat BPM-nya turun perlahan selama sesi napas 2–3 menit!
- ✅ Suara latar lembut / chime fase napas (Web Audio API, tanpa file audio) **default mati**, slider volume tersedia.

**F11. Export Kartu Skrining Otonom** *(A2)* — kartu ringkas (profil otonom, Stress Score, BPM, RMSSD, keseimbangan Simpatetik/Parasimpatetik, disclaimer). `window.print()` dengan stylesheet cetak rapi (+ opsional PNG via `html-to-image`).

**F12. Dark Mode "Obsidian Deep"** *(A2)* — class-based, mengikuti sistem + toggle, tanpa *flash* saat muat.

---

## 4. Peta Halaman, Pipeline rPPG & Alur Pengguna

### 4.1 Peta Halaman
| Route | Akses | Pemilik | Data yang dibaca | State wajib |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Publik | A2 | — | Loading hero, reduced-motion |
| `/auth` | Publik | A3 | — | Error form, loading submit |
| `/scan` | User (wajib login) | A2 | Konteks prefill terakhir | Redirect `/auth` jika belum login, izin kamera ditolak, SQI rendah |
| `/dashboard` | User (wajib login) | A3 | Scan terbaru, logs | Redirect `/auth`, skeleton, **empty**, error |
| `/recovery` | User (wajib login) | A3 | Plan, logs | Redirect `/auth`, skeleton, **empty**, error |
| `/breathe` | User (wajib login) | A2 | — | Redirect `/auth`, reduced-motion, kamera opsional |
| `/settings` | User (wajib login) | A2 | Akun, tema, preferensi ROI | Redirect `/auth`, dialog konfirmasi |

### 4.2 Spesifikasi Teknis Pipeline rPPG (`apps/web/src/lib/rppg/` — milik A2)
Alur matematis yang ringkas dan dapat dijelaskan ke juri dalam 2 menit:
1. **Deteksi Wajah & ROI (`faceMesh.ts`):** `@mediapipe/tasks-vision` (`FaceLandmarker`) mendeteksi 468 titik wajah per frame (~30 fps). Dipilih 3 poligon kulit dengan pembuluh darah kapiler padat & bebas rambut/mata/mulut: **Dahi** (landmark `10, 67, 109, 338, 297, 151`), **Pipi Kiri**, dan **Pipi Kanan**.
2. **Ekstraksi RGB & Normalisasi Pencahayaan (`posSignal.ts`):** Rata-rata spasial `(R, G, B)` dihitung dari ketiga ROI tiap frame (dapat memanfaatkan `@techstark/opencv-js` atau TypedArray buffer) bersama timestamp presisi `performance.now()`.
3. **Algoritma POS (*Plane-Orthogonal-to-Skin*, Wang et al. 2017):**
   - Pada jendela geser 1.6 detik, normalisasi tiap kanal terhadap rata-rata jendela (`Cn = C / mean(C)`).
   - Proyeksikan ke dua sumbu ortogonal terhadap perubahan intensitas cahaya: `S1 = Gn - Bn`, `S2 = Gn + Bn - 2·Rn`.
   - Gabungkan `h = S1 + (std(S1) / std(S2)) · S2` untuk memisahkan sinyal denyut nadi dari artefak gerak kepala & kedipan cahaya.
4. **Resampling & Filter Bandpass:** Resampling interpolasi linear ke frekuensi seragam `30 Hz`, *detrending*, lalu terapkan filter bandpass **0.7–3.5 Hz** (setara **42–210 BPM**).
5. **Ekstraksi BPM, IBI & HRV (`hrvMetrics.ts`):**
   - **BPM utama:** kombinasi deteksi puncak spektrum FFT (dengan interpolasi parabolik) dan rata-rata interval antar-puncak (*Inter-Beat Interval* / IBI).
   - **Filter artefak IBI:** hanya terima interval 300–1500 ms dan buang outlier > ±20% dari median lokal.
   - **HRV Time-Domain:**
     - `SDNN` = standar deviasi seluruh IBI valid (ms).
     - `RMSSD` = akar kuadrat rata-rata kuadrat selisih berurutan `(IBI[i+1] - IBI[i])` (ms) — indikator kuat tonus parasimpatetik (*vagal*).
     - `pNN50` = persentase pasangan IBI berurutan dengan selisih > 50 ms.
   - **Rasio Simpatetik/Parasimpatetik (`LF/HF`):** dari daya spektral IBI pada pita `LF (0.04–0.15 Hz)` dibanding `HF (0.15–0.40 Hz)` *(dicatat jujur di `model_card.md` sebagai estimasi jendela ultra-pendek 20–30 detik)*.
   - **Signal Quality Index (`SQI 0–100`):** dihitung dari rasio energi puncak frekuensi dominan terhadap total energi pita jantung (*Spectral SNR*), kestabilan posisi landmark wajah, dan kecukupan kecerahan ROI.
6. **Penanda Ketidakteraturan Ritme (`irregular_rhythm_flag`):** `true` jika koefisien variasi IBI atau lonjakan selisih antar-detak ekstrem meski SQI tinggi (≥ 70%) — ditampilkan sebagai pesan tenang *"Terdeteksi variasi jarak detak cukup tinggi; ulangi scan saat diam atau konsultasikan jika keluhan berlanjut"*, bukan diagnosis aritmia.

### 4.3 Alur Utama & Data
```mermaid
sequenceDiagram
  participant U as Pengguna
  participant B as Browser (PulseCam + Chart.js)
  participant A as API (FastAPI ML + Gemini)
  participant W as Web (Next.js Route Handlers)
  participant D as PostgreSQL
  U->>B: Tatap kamera 20 dtk (atau pilih Demo Sinyal)
  B->>B: MediaPipe Face Mesh + POS rPPG -> BPM, HRV, SQI
  B->>A: POST /ai/api/v1/analyze (hanya angka biometrik)
  A-->>B: profile, stress_score, sym/para %, risk, triggers
  B->>W: POST /api/data/scans (user_id dari cookie sesi)
  W->>D: Simpan ke tabel scans
  B-->>U: Redirect ke /dashboard
```

### 4.4 Alur Terperinci per Skenario & Jalur Error

**Skenario 1 — Juri Tanpa Kamera (target < 30 detik)**
1. Buka `/` → klik **Mulai Scan 20 Detik** → diarahkan ke `/auth?next=/scan` (bila belum masuk) → masuk / daftar akun.
2. Di `/scan`, klik salah satu preset **Simulasi Sinyal Demo** (mis. *Mahasiswa Begadang — Fight-or-Flight*).
3. Monitor `Chart.js` mengalirkan gelombang BVP sintetis secara live selama beberapa detik → otomatis memanggil `POST /ai/api/v1/analyze` → hasil disimpan ke PostgreSQL via `/api/data/scans` → redirect ke `/dashboard`.
4. Di `/dashboard`, geser slider What-If *"tidur +2 jam, RMSSD +15 ms"* → skor & keseimbangan Simpatetik/Parasimpatetik berubah real-time.
5. Buka `/recovery` → **Aksi Seketika (3 menit)** & rencana 7 hari tampil → klik ke `/breathe`.

**Skenario 2 — Demo Panggung Live Kamera (Daya Ledak Juri)**
1. Buka `/scan`, aktifkan tombol **Mode Proyektor** agar grafik `Chart.js` dan angka BPM membesar tajam.
2. Juri duduk di depan laptop berkamera; indikator SQI mengonfirmasi wajah terkunci & pencahayaan cukup.
3. Klik **Mulai Scan 20 Detik** → MediaPipe mengunci ROI dahi & pipi → gelombang nadi juri bergerak live di layar proyektor → detik ke-20 selesai, kamera dimatikan bersih (`track.stop()`), skor & profil otonom langsung tampil.

**Skenario 3 — Pengguna Baru (Terdaftar)**
1. `/auth` → Daftar → cookie sesi `ce_session` dibuat → `/scan`.
2. Scan kamera 20 detik (isi konteks tidur & kafein) → hasil tersimpan di PostgreSQL → `/dashboard`.
3. `/recovery` → rencana 7 hari dibuat & disimpan → check-in harian (tanggal lokal).

**Skenario 4 — Pengguna Kembali & Scan Pagi**
1. `/auth` → Masuk → `/dashboard` memuat scan terbaru + grafik tren BPM/RMSSD/Stress Score 14 hari.
2. Klik **Scan Ulang** → `/scan` (prefill konteks tidur/kafein terakhir) → scan baru → `/recovery` membuat rencana baru (rencana lama tetap tersimpan sebagai riwayat).

**Skenario 5 — Hapus Data & Privasi**
`/settings` → "Hapus semua data saya" → dialog konfirmasi → hapus `scans` (cascade `recovery_plans`) & `daily_logs` di PostgreSQL via `DELETE /api/data/me/data` → kembali ke `/` dengan toast konfirmasi.

**Skenario 6 — Penanganan Error & Edge-Case**
| Kejadian | Perilaku UI |
| :--- | :--- |
| Izin kamera ditolak / webcam tidak ada | Pesan ramah + tombol 1-klik **"Gunakan Simulasi Sinyal Demo"** |
| Pencahayaan terlalu redup / wajah bergerak (SQI < 45%) | Peringatan halus non-menghakimi (*"Tambah cahaya atau tahan posisi kepala sebentar"*) + opsi pakai demo |
| API AI mati / timeout | Pesan "Mesin AI sedang sibuk" + tombol **Coba lagi** (hasil metrik scan tetap tersimpan di memori sementara) |
| Gemini gagal / limit kuota | Tetap tampilkan protokol fallback (HTTP 200), lencana "Protokol standar" (bukan error) |
| `422` validasi | Pesan di dekat field terkait |
| `429` rate limit | "Terlalu banyak percobaan, coba lagi sebentar" |
| Belum login / Sesi kedaluwarsa (`401`) | Arahkan ke `/auth?next=...` dengan pesan wajib masuk / sesi berakhir |
| `localStorage` ditolak | Banner "penyimpanan lokal tidak tersedia"; tema kembali ke default sistem tanpa mengganggu autentikasi/scan |

### 4.5 Preset Sinyal Demo (`data/demoPresets.ts`, untuk tanpa webcam / uji cepat)
| Preset | BPM | RMSSD (ms) | SDNN (ms) | pNN50 (%) | LF/HF | Tidur | Kafein | Konteks | Harapan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Mahasiswa Begadang (Fight-or-Flight) | 96 | 18.5 | 26.0 | 4.0 | 3.8 | 4.5 | 3 | `Kurang Tidur` | High/Severe |
| Pekerja Tertekan Deadline | 82 | 31.0 | 42.0 | 12.0 | 2.1 | 6.0 | 2 | `Kerja/Belajar` | Moderate |
| Kondisi Rileks (Rest-and-Digest) | 64 | 58.0 | 72.0 | 34.0 | 0.8 | 8.0 | 0 | `Istirahat` | Low |

Preset ini tidak hanya mengisi form, melainkan juga membangkitkan **gelombang BVP sintetis** (`demoSignals.ts`) sehingga grafik **Chart.js** tetap berdenyut live selama beberapa detik saat demo tanpa kamera!

### 4.6 Algoritma Streak (`lib/streak.ts`, fungsi murni)
```text
input : himpunan log_date (YYYY-MM-DD lokal), today (YYYY-MM-DD lokal)
start : today jika ada log hari ini; selain itu kemarin jika ada log kemarin; selain itu streak = 0
current = jumlah hari berurutan mundur dari start selama log_date ada
longest = run berurutan terpanjang dalam seluruh log
```
Wajib ada tes unit (log kosong, hanya hari ini, hanya kemarin, bolong 1 hari, lintas bulan).

---

## 5. Rancangan AI Modeling (`ml/`) — milik A1

### 5.1 Dataset HRV & Strategi Label (Hari 1–2)
- **Kandidat Utama:** Dataset HRV Stres publik (mis. **SWELL-KW HRV Dataset** / **WESAD HRV Features Kaggle** yang memuat fitur `HR`, `RMSSD`, `SDNN`, `pNN50`, `LF_HF` serta kondisi label `no stress`, `time pressure`, `interruption`).
- **Langkah Wajib:**
  1. Unduh & audit dataset di `ml/column_mapping.md`: cek lisensi, distribusi tiap fitur, outlier fisiologis, dan kesesuaian skala dengan output rPPG kamera 20–30 detik.
  2. Jika dataset publik tidak memuat konteks gaya hidup (`sleep_hours`, `caffeine_cups`, `activity_context`), lakukan **pendekatan hibrida**: pertahankan metrik HRV asli dari dataset, lalu sintesis kolom konteks secara berkorelasi berdasar literatur fisiologi (mis. `Kurang Tidur` berkorelasi dengan penurunan `RMSSD` & kenaikan `HR`) + noise terkontrol. Dokumentasikan jujur di `docs/model_card.md`.
  3. **Strategi Label `stress_score` (0–100, bebas leakage):**
     - **Strategi A (diutamakan):** turunkan skor stres kontinu 0–100 dari kolom kondisi label asli (`no stress` → rentang 10–30, `interruption` → 40–65, `time pressure` → 65–90, dikombinasikan dengan deviasi dari baseline subjek bila ada di dataset—**tanpa** memakai langsung rumus fitur input yang identik dengan fitur latih agar tidak terjadi R² palsu ≈ 0.99).
     - **Strategi B (fallback):** indeks beban otonom berbasis literatur klinis HRV (Task Force ESC/NASPE; Shaffer & Ginsberg 2017) + noise terkontrol; Random Forest berperan sebagai *surrogate model* non-linier.

### 5.2 Fitur Input Model (8 fitur) & Rentang
| Fitur | Tipe | Rentang | Catatan |
| :--- | :--- | :--- | :--- |
| `heart_rate_bpm` | float | 40–180 | Denyut jantung per menit |
| `rmssd_ms` | float | 5–150 | Root Mean Square of Successive Differences |
| `sdnn_ms` | float | 8–180 | Standard Deviation of NN intervals |
| `pnn50_pct` | float | 0–80 | Persentase selisih IBI > 50 ms |
| `lf_hf_ratio` | float | 0.2–8.0 | Rasio daya Low/High Frequency |
| `sleep_hours` | float | 2–12 | Durasi tidur malam terakhir |
| `caffeine_cups` | int | 0–8 | Asupan kafein hari ini (cangkir kopi/teh pekat) |
| `activity_context` | enum | `Istirahat`, `Kerja/Belajar`, `Setelah Kafein`, `Kurang Tidur`, `Pasca Olahraga` | Konteks saat pemindaian |

### 5.3 Pipeline Model (Scikit-Learn)
1. **Autonomic Profile Clustering** — `cluster_scaler.joblib` + `kmeans_profile.joblib`
   - Input: **7 fitur numerik** (tanpa `activity_context`) distandarisasi (`StandardScaler`).
   - `KMeans(n_clusters=4, random_state=42, n_init=10)`. Justifikasi k=4 via *elbow* + *silhouette* di `notebook.ipynb`.
   - **Mapping profil berbasis centroid z-score** (greedy tanpa tumpang tindih), disimpan di `profile_map.json` beserta ringkasan & centroid skala asli:

| Urutan | Profil Otonom | Aturan (ruang z-score) |
| :--- | :--- | :--- |
| 1 | **Fight-or-Flight Overload** | `z(heart_rate_bpm) + z(lf_hf_ratio) − z(rmssd_ms)` tertinggi |
| 2 | **Exhausted & Depleted** | dari sisa: `−z(sleep_hours) − z(sdnn_ms)` tertinggi |
| 3 | **Stimulated & Tense** | dari sisa: `z(caffeine_cups) + 0.5·z(heart_rate_bpm)` tertinggi |
| 4 | **Rest-and-Digest Balanced** | cluster sisanya (variabilitas sehat, nadi tenang) |

   Tambahkan `assert` bahwa keempat profil terpetakan ke empat cluster berbeda.

2. **Autonomic Stress Predictor** — `rf_preprocessor.joblib` + `rf_stress.joblib`
   - Input: **8 fitur** (7 numerik `StandardScaler` + `activity_context` `OneHotEncoder(handle_unknown="ignore")`).
   - `RandomForestRegressor(n_estimators=200, max_depth=10, min_samples_leaf=5, random_state=42)` (`min_samples_leaf=5` menjaga kurva What-If Simulator halus).
   - **Evaluasi** → `metrics.json`: split 80/20 + 5-fold CV; **R², MAE**; baseline `LinearRegression`; permutation importance; silhouette; **`feature_ranges`**.
   - Skor dibulatkan 1 desimal, di-*clip* 0–100.
3. **Sanity Check otomatis (akhir `train_model.py`):**
   - Meningkatkan `rmssd_ms` (+20 ms), menurunkan `lf_hf_ratio` (-1.5), dan menambah tidur (5→7.5 jam) menurunkan `stress_score` (`delta_score < 0`).
   - 3 preset demo menghasilkan tingkat risiko sesuai harapan.
4. **Keseimbangan Simpatetik vs Parasimpatetik & Risk Level (deterministik di `ml_service.py`):**
   - `sympathetic_pct = round(clip(100 * (0.65 * (lf_hf_ratio / (1 + lf_hf_ratio)) + 0.35 * (1 - min(rmssd_ms, 80) / 80)), 15, 85))`
   - `parasympathetic_pct = 100 - sympathetic_pct`
   - **Risk Level:** `Low < 30`, `Moderate 30–59.9`, `High 60–79.9`, `Severe ≥ 80`.
   - **Konteks Olahraga:** bila `activity_context == "Pasca Olahraga"`, beri catatan bahwa peningkatan BPM adalah respons fisiologis wajar, jangan naikkan ke *Severe* hanya karena BPM tinggi.
   - **Override keselamatan:** bila `activity_context != "Pasca Olahraga"` dan (`heart_rate_bpm ≥ 115` saat `Istirahat` **atau** (`rmssd_ms < 15` **dan** `sleep_hours < 4.5`)), minimal `High`. `show_professional_help = true` jika `Severe` **atau** (`activity_context != "Pasca Olahraga"` dan (`heart_rate_bpm ≥ 120` **atau** `heart_rate_bpm < 45`)).

### 5.4 Radar Otonom (0–100, makin tinggi makin bugar; dihitung di `ml_service.py`)
```text
vagal_tone        = min(100, round(100 * (rmssd_ms / 70)))
autonomic_balance = round(100 * (1 / (1 + lf_hf_ratio / 1.5)))
cardiac_calm      = 100 jika 55 ≤ bpm ≤ 75; selain itu max(0, round(100 − 2.2 × jarak_ke_55_75))
recovery_readiness= round(0.5 * min(100, 100 * sdnn_ms / 80) + 0.5 * (100 if 7 ≤ sleep ≤ 9 else max(0, 100 − 25 × jarak_ke_7_9)))
```

### 5.5 Top Trigger Factors (maks 3, urut berdasarkan seberapa jauh melampaui ambang)
| Kondisi | Teks |
| :--- | :--- |
| `lf_hf_ratio ≥ 2.5` | "Dominasi saraf simpatetik (mode Fight-or-Flight)" |
| `rmssd_ms < 25` | "Variabilitas detak (RMSSD) rendah — tanda kelelahan pemulihan" |
| `heart_rate_bpm ≥ 95` (non-olahraga) | "Denyut jantung istirahat tergolong tinggi" |
| `sleep_hours < 6.5` | "Durasi tidur kurang menghambat pemulihan otonom" |
| `caffeine_cups ≥ 3` | "Asupan kafein tinggi memicu stimulasi jantung" |
| `sdnn_ms < 30` | "Daya adaptasi stres keseluruhan (SDNN) menurun" |

Tidak ada kondisi terpenuhi → "Keseimbangan saraf otonommu tergolong stabil".

### 5.6 Generative AI — AI Autonomic Recovery Coach (`llm_service.py`)
- **Model:** env `GEMINI_MODEL` (default `gemini-2.5-flash`) via `google-genai`.
- **Input terstruktur:** `profile_name`, `stress_score`, `sympathetic_pct`, `parasympathetic_pct`, `heart_rate_bpm`, `rmssd_ms`, `risk_level`, `top_triggers`, `activity_context`.
- **Output JSON:**
  - `immediate_action`: `{ title, technique, duration_minutes (3-5), steps: string[3..4], rationale }` — aksi instan yang bisa langsung dilakukan di kursi sekarang juga.
  - `plan`: tepat **7 objek** harian (`day` 1–7 unik, `title`, `description`, `breathing_technique`, `estimated_minutes`).
- Validasi Pydantic → gagal retry 1x → **fallback statis (`fallback_plans.py`)** per profil otonom (`source: "fallback"`, HTTP 200).
- **Aturan prompt:** Bahasa Indonesia, hangat, **tanpa diagnosis penyakit jantung / saran obat**, realistis untuk pelajar & pekerja.

---

## 6. Desain Database (PostgreSQL 16 mandiri)

Simpan di `docker/postgres/init.sql` (idempoten). `init.sql` hanya berjalan saat inisialisasi volume pertama.

```sql
-- 1. USERS
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  full_name text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists users_email_lower_idx on public.users (lower(email));

-- 2. SCANS (hanya angka biometrik & hasil AI — TANPA video/gambar wajah)
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  scan_mode text not null default 'camera' check (scan_mode in ('camera','demo')),
  heart_rate_bpm numeric not null check (heart_rate_bpm between 40 and 180),
  rmssd_ms numeric not null check (rmssd_ms between 5 and 150),
  sdnn_ms numeric not null check (sdnn_ms between 8 and 180),
  pnn50_pct numeric not null check (pnn50_pct between 0 and 80),
  lf_hf_ratio numeric not null check (lf_hf_ratio between 0.2 and 8.0),
  signal_quality int not null check (signal_quality between 0 and 100),
  irregular_rhythm_flag boolean not null default false,
  sleep_hours numeric not null check (sleep_hours between 2 and 12),
  caffeine_cups int not null check (caffeine_cups between 0 and 8),
  activity_context text not null
    check (activity_context in ('Istirahat','Kerja/Belajar','Setelah Kafein','Kurang Tidur','Pasca Olahraga')),
  profile_id int not null,
  profile_name text not null,
  profile_summary text not null,
  stress_score numeric not null check (stress_score between 0 and 100),
  sympathetic_pct int not null check (sympathetic_pct between 0 and 100),
  parasympathetic_pct int not null check (parasympathetic_pct between 0 and 100),
  risk_level text not null check (risk_level in ('Low','Moderate','High','Severe')),
  radar_metrics jsonb not null default '{}'::jsonb,
  top_triggers jsonb not null default '[]'::jsonb,
  show_professional_help boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_scans_user_created
  on public.scans (user_id, created_at desc);

-- 3. RECOVERY_PLANS (1 immediate_action + 7 baris harian per scan)
create table if not exists public.recovery_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  scan_id uuid not null references public.scans(id) on delete cascade,
  immediate_action jsonb not null default '{}'::jsonb,
  day_number int not null check (day_number between 1 and 7),
  title text not null,
  description text not null,
  breathing_technique text not null,
  estimated_minutes int not null default 10 check (estimated_minutes between 1 and 60),
  source text not null default 'gemini' check (source in ('gemini','fallback')),
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (scan_id, day_number)
);

-- 4. DAILY_LOGS (tanggal LOKAL YYYY-MM-DD)
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  log_date date not null,
  morning_bpm numeric check (morning_bpm is null or (morning_bpm between 40 and 180)),
  morning_rmssd numeric check (morning_rmssd is null or (morning_rmssd between 5 and 150)),
  mood_score int check (mood_score between 1 and 5),
  sleep_hours numeric check (sleep_hours is null or (sleep_hours between 2 and 12)),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);
```

---

## 7. Kontrak API & Tipe Bersama

### 7.1 Format Error Standar
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Nilai RMSSD harus di antara 5 hingga 150 ms." } }
```
Kode: `VALIDATION_ERROR` 422 · `RATE_LIMITED` 429 · `UNAUTHENTICATED` 401 · `INVALID_CREDENTIALS` 401 · `EMAIL_TAKEN` 409 · `NOT_FOUND` 404 · `MODEL_NOT_READY` 503 · `INTERNAL_ERROR` 500.

### 7.2 FastAPI — AI Service (`/ai/*` di prod; `http://localhost:8000` di dev) — milik A1
`ScanMetricsInput`:
```json
{
  "heart_rate_bpm": 92.4, "rmssd_ms": 21.5, "sdnn_ms": 29.0, "pnn50_pct": 6.2,
  "lf_hf_ratio": 3.4, "signal_quality": 86, "irregular_rhythm_flag": false,
  "sleep_hours": 5.0, "caffeine_cups": 2, "activity_context": "Kurang Tidur"
}
```
- **`GET /health`** → `{ "status":"ok", "models_loaded":true, "model_version":"2026-12-01", "llm_configured":true }`
- **`POST /api/v1/analyze`** — Request: `ScanMetricsInput`. Response 200:
```json
{
  "profile_id": 0,
  "profile_name": "Fight-or-Flight Overload",
  "profile_summary": "Sistem saraf simpatetik dominan dengan variabilitas detak rendah, menandakan tubuh sedang menahan beban stres tinggi.",
  "stress_score": 74.2,
  "sympathetic_pct": 76,
  "parasympathetic_pct": 24,
  "risk_level": "High",
  "radar_metrics": { "vagal_tone": 31, "autonomic_balance": 31, "cardiac_calm": 62, "recovery_readiness": 43 },
  "top_triggers": ["Dominasi saraf simpatetik (mode Fight-or-Flight)", "Variabilitas detak (RMSSD) rendah — tanda kelelahan pemulihan", "Durasi tidur kurang menghambat pemulihan otonom"],
  "show_professional_help": false,
  "disclaimer": "Hasil ini adalah skrining kebugaran berbasis rPPG kamera, bukan diagnosis medis."
}
```
- **`POST /api/v1/simulate`** — Request: `{ "baseline": ScanMetricsInput, "modified": ScanMetricsInput }`. Response 200 (< 100 ms):
```json
{
  "baseline": { "stress_score": 74.2, "risk_level": "High", "profile_name": "Fight-or-Flight Overload", "sympathetic_pct": 76 },
  "modified": { "stress_score": 41.8, "risk_level": "Moderate", "profile_name": "Rest-and-Digest Balanced", "sympathetic_pct": 45,
                "radar_metrics": { "vagal_tone": 64, "autonomic_balance": 58, "cardiac_calm": 95, "recovery_readiness": 79 } },
  "delta_score": -32.4,
  "risk_changed": true
}
```
- **`POST /api/v1/generate-plan`** — Request: `{ "input": ScanMetricsInput, "analysis": { profile_name, stress_score, sympathetic_pct, risk_level, top_triggers } }`. Response 200:
```json
{
  "source": "gemini",
  "immediate_action": {
    "title": "Turunkan Ketegangan dalam 3 Menit",
    "technique": "Cyclic Sighing",
    "duration_minutes": 3,
    "steps": ["Tarik napas melalui hidung hingga paru terasa hampir penuh.", "Tarik napas kedua singkat lewat hidung untuk mengisi ruang tersisa.", "Hembuskan perlahan lewat mulut dua kali lebih lama dari tarikan."],
    "rationale": "Hembusan napas panjang merangsang saraf vagus untuk menurunkan dominasi simpatetik."
  },
  "plan": [
    { "day": 1, "title": "Jeda Napas 3 Menit Sebelum Tidur", "description": "...", "breathing_technique": "Cyclic Sighing", "estimated_minutes": 5 }
  ]
}
```

### 7.3 Next.js Route Handlers — Auth & Data (`/api/*`) — milik A3
Cookie sesi: `ce_session` (`httpOnly`, `sameSite=lax`, `secure` di prod). `user_id` **selalu** dari sesi server.

| Method & Path | Body / Query | Respons |
| :--- | :--- | :--- |
| `POST /api/auth/register` | `{email, password, full_name}` | `201 {user}` + set cookie · `409 EMAIL_TAKEN` |
| `POST /api/auth/login` | `{email, password}` | `200 {user}` + set cookie · `401 INVALID_CREDENTIALS` · `429` |
| `POST /api/auth/logout` | — | `204` + hapus cookie |
| `GET /api/auth/me` | — | `200 {user}` · `401` |
| `POST /api/data/scans` | `{scan_mode, input, result}` | `201 {scan: StoredScan}` |
| `GET /api/data/scans/latest` | — | `200 {scan \| null}` |
| `GET /api/data/scans` | `?limit=14` | `200 {scans: StoredScan[]}` |
| `POST /api/data/plans` | `{scan_id, source, immediate_action, plan: PlanDay[7]}` | `201 {plan: StoredPlan}` (idempoten → `200`) |
| `GET /api/data/plans` | `?scan_id=` | `200 {plan: StoredPlan \| null}` |
| `PATCH /api/data/plans/{id}` | `{is_completed}` | `200 {day: StoredPlanDay}` |
| `PUT /api/data/logs/{log_date}` | `{morning_bpm?, morning_rmssd?, mood_score?, sleep_hours?, notes?}` | `200 {log: DailyLog}` (upsert) |
| `GET /api/data/logs` | — | `200 {logs: DailyLog[]}` (urut naik, maks 400) |
| `DELETE /api/data/me/data` | — | `204` (hapus scans, plans, logs) |
| `DELETE /api/data/me` | — | `204` + hapus cookie (hapus akun) |

### 7.4 Tipe TypeScript Bersama (`apps/web/src/lib/types.ts` & `constants.ts`)
```ts
export type RiskLevel = "Low" | "Moderate" | "High" | "Severe";
export type ActivityContext = "Istirahat" | "Kerja/Belajar" | "Setelah Kafein" | "Kurang Tidur" | "Pasca Olahraga";
export type ScanMode = "camera" | "demo";
export type UserMode = "user";

export interface ScanMetricsInput {
  heart_rate_bpm: number; rmssd_ms: number; sdnn_ms: number; pnn50_pct: number;
  lf_hf_ratio: number; signal_quality: number; irregular_rhythm_flag: boolean;
  sleep_hours: number; caffeine_cups: number; activity_context: ActivityContext;
}
export interface AutonomicRadar {
  vagal_tone: number; autonomic_balance: number; cardiac_calm: number; recovery_readiness: number;
}
export interface AnalysisResult {
  profile_id: number; profile_name: string; profile_summary: string;
  stress_score: number; sympathetic_pct: number; parasympathetic_pct: number;
  risk_level: RiskLevel; radar_metrics: AutonomicRadar; top_triggers: string[];
  show_professional_help: boolean; disclaimer: string;
}
export interface SimulateResponse {
  baseline: { stress_score: number; risk_level: RiskLevel; profile_name: string; sympathetic_pct: number };
  modified: { stress_score: number; risk_level: RiskLevel; profile_name: string; sympathetic_pct: number; radar_metrics: AutonomicRadar };
  delta_score: number; risk_changed: boolean;
}
export interface ImmediateAction {
  title: string; technique: string; duration_minutes: number; steps: string[]; rationale: string;
}
export interface PlanDay {
  day: number; title: string; description: string; breathing_technique: string; estimated_minutes: number;
}
export interface RecoveryPlanResponse { source: "gemini" | "fallback"; immediate_action: ImmediateAction; plan: PlanDay[] }
export interface StoredScan { id: string; created_at: string; scan_mode: ScanMode; input: ScanMetricsInput; result: AnalysisResult }
export interface StoredPlanDay extends PlanDay { id: string; is_completed: boolean; completed_at: string | null }
export interface StoredPlan { scan_id: string; source: "gemini" | "fallback"; immediate_action: ImmediateAction; days: StoredPlanDay[] }
export interface DailyLog { log_date: string; morning_bpm: number | null; morning_rmssd: number | null; mood_score: number | null; sleep_hours: number | null; notes: string | null }
export interface ApiError { error: { code: string; message: string } }

export const INPUT_RANGES = {
  heart_rate_bpm: { min: 40, max: 180, step: 1 },
  rmssd_ms:       { min: 5,  max: 150, step: 0.5 },
  sdnn_ms:        { min: 8,  max: 180, step: 0.5 },
  pnn50_pct:      { min: 0,  max: 80,  step: 0.5 },
  lf_hf_ratio:    { min: 0.2, max: 8.0, step: 0.1 },
  sleep_hours:    { min: 2,  max: 12,  step: 0.5 },
  caffeine_cups:  { min: 0,  max: 8,   step: 1 },
} as const;
```

---

## 8. Deployment, Infra & Operasional (VPS) — milik A1

### 8.1 `docker-compose.yml` (acuan)
```yaml
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./docker/postgres/init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
  api:
    build: ./apps/api
    restart: unless-stopped
    environment:
      GEMINI_API_KEY: ${GEMINI_API_KEY}
      GEMINI_MODEL: ${GEMINI_MODEL:-gemini-2.5-flash}
      CORS_ORIGINS: ${CORS_ORIGINS:-}
  web:
    build:
      context: ./apps/web
      args:
        NEXT_PUBLIC_API_BASE_URL: /ai
        NEXT_PUBLIC_USE_MOCK_API: "false"
    restart: unless-stopped
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      AUTH_SECRET: ${AUTH_SECRET}
    depends_on:
      db:
        condition: service_healthy
  caddy:
    image: caddy:2
    restart: unless-stopped
    ports: ["80:80", "443:443"]
    environment:
      SITE_ADDRESS: ${SITE_ADDRESS:-:80}
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config
    depends_on: [web, api]
volumes:
  pgdata:
  caddy_data:
  caddy_config:
```
`docker-compose.dev.yml` (dipakai eksplisit: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up db`) hanya menambah `ports: ["127.0.0.1:5432:5432"]` pada `db`.

### 8.2 `Caddyfile`
```text
{$SITE_ADDRESS} {
  encode zstd gzip
  handle_path /ai/* {
    reverse_proxy api:8000
  }
  handle {
    reverse_proxy web:3000
  }
}
```
Pastikan header `X-Forwarded-For` diteruskan oleh Caddy agar rate limiter FastAPI akurat.

### 8.3 Dockerfile (acuan)
**`apps/api/Dockerfile`**
```dockerfile
FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
RUN useradd -m appuser && chown -R appuser /srv
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
```
**`apps/web/Dockerfile`** (multi-stage; `next.config` memakai `output: "standalone"`)
```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci
FROM node:20-alpine AS build
WORKDIR /app
ARG NEXT_PUBLIC_API_BASE_URL=/ai
ARG NEXT_PUBLIC_USE_MOCK_API=false
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL NEXT_PUBLIC_USE_MOCK_API=$NEXT_PUBLIC_USE_MOCK_API
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build
FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

### 8.4 Checklist Provisioning VPS & Syarat HTTPS Webcam
1. Pilih VPS (≥ 2 GB RAM atau tambah swap 2 GB) dan **domain/subdomain**; arahkan A-record ke IP VPS **sejak Step 1**.
2. **Syarat Kritis Webcam:** Browser memblokir `navigator.mediaDevices.getUserMedia()` pada situs non-HTTPS selain `localhost`. Domain + sertifikat TLS Caddy **wajib aktif** sebelum pengujian kamera di staging/HP.
3. Buat user non-root, login SSH dengan key, nonaktifkan login password, aktifkan `ufw` (22/80/443).
4. Pasang Docker Engine + Compose plugin; atur rotasi log (`max-size`).
5. Clone repo, buat `.env` di server (nilai rahasia **tidak** di git), `docker compose up -d --build`.
6. Verifikasi: `docker compose ps` (semua *healthy*), `https://DOMAIN/ai/health`, halaman utama, dan izin kamera di laptop & HP.
7. Jalankan `scripts/backup_db.sh` (`pg_dump`) sebelum deploy besar dan sebelum submit; simpan salinan di luar VPS.

---

## 9. Dampak, Validasi Silang & Bukti (untuk Penilaian Juri)
1. **Statistik bersumber (`data/sources.ts`):** 2–3 data terverifikasi (WHO penyakit kardiovaskular & stres kerja, Kemenkes RI tren hipertensi/stres, studi korelasi HRV & stres otonom). Wajib verifikasi angka & tautan sumber asli.
2. **Validasi Silang BPM & Uji Pengguna (8–10 responden):**
   - Uji akurasi *PulseCam* dibanding **Pulse Oximeter jari atau Smartwatch** saat duduk tenang dengan pencahayaan baik; catat **MAE (selisih rata-rata BPM)** secara jujur di `docs/user_testing.md`.
   - Kumpulkan skor **SUS (System Usability Scale)** + 2 pertanyaan terbuka + perbaikan UI yang benar-benar diterapkan.
3. **Model Card (`docs/model_card.md`):** sumber dataset HRV, formula POS rPPG & keterbatasan jendela 20 detik, metrik ML (R², MAE, CV, silhouette, baseline), rumus Simpatetik/Parasimpatetik & radar, batasan cahaya/warna kulit/gerakan, serta penegasan non-diagnosis.
4. **Dampak SDG 3:** mendemokratisasi kesadaran kesehatan jantung & stres biologis (*0 rupiah hardware*) bagi mahasiswa & masyarakat luas.

---

## 10. Panduan Kerja Paralel & Alur Pembuatan 3 Orang

Agar **Anggota 1 (A1)**, **Anggota 2 (A2)**, dan **Anggota 3 (A3)** bisa bekerja bersamaan tanpa saling menunggu dan tanpa *merge conflict*, ikuti alur paralel berbasis kontrak (`types.ts` + `mockApi.ts`) berikut ini.

### 10.1 Diagram Alur Kerja Paralel (Sync 0 → Submit)
```mermaid
flowchart TB
  S0["SYNC 0 (25 Nov malam): Repo bersih, types.ts & constants.ts terkunci, mockApi aktif"]
  S0 --> A1_1["A1: Audit Dataset HRV + Training ML (6 artefak)"]
  S0 --> A2_1["A2: Design System + Landing + rPPG Engine (lib/rppg)"]
  S0 --> A3_1["A3: PostgreSQL init.sql + Auth + StorageAdapter"]

  A1_1 --> S1["SYNC 1 (29 Nov malam): Model siap, rPPG lolos tes sinyal sintetis, Auth/Storage jalan"]
  A2_1 --> S1
  A3_1 --> S1

  S1 --> A1_2["A1: FastAPI /analyze, /simulate, /generate-plan + pytest"]
  S1 --> A2_2["A2: /scan (Face Mesh + Live Chart.js + Demo Sinyal)"]
  S1 --> A3_2["A3: /api/data/* + /dashboard + /recovery + Streak"]

  A1_2 --> S2["SYNC 2 (4 Des malam): Matikan MOCK_API -> Integrasi Penuh Lokal"]
  A2_2 --> S2
  A3_2 --> S2

  S2 --> A1_3["A1: Docker Compose penuh + Caddy HTTPS VPS"]
  S2 --> A2_3["A2: /settings + /breathe (Biofeedback) + ExportCard"]
  S2 --> A3_3["A3: Tes Isolasi DB + What-If Simulator"]

  A1_3 --> S4["SYNC 4 (12 Des malam): FEATURE FREEZE di URL HTTPS Publik"]
  A2_3 --> S4
  A3_3 --> S4

  S4 --> S5["Step 5-6 (13-18 Des): Validasi Silang BPM vs Oximeter, SUS, Video Demo, Submit"]
```

### 10.2 Buku Pegangan & Checklist Pengerjaan Per Anggota

> **Cara pakai:** Centang `- [x]` setiap butir yang sudah selesai & lolos verifikasi lokal sebelum push/PR ke `main`.

#### A. Checklist Anggota 1 — *AI/ML HRV, Backend FastAPI & Infra/VPS*
- **Folder milik A1:** `ml/**`, `apps/api/**`, `docs/model_card.md`, `docker-compose*.yml`, `Caddyfile`, `apps/web/Dockerfile`, `.dockerignore`, `scripts/**`.
- **Cara kerja paralel:** A1 tidak perlu menyentuh UI Next.js. Pastikan JSON respons FastAPI persis §7.2 agar saat A3 mengubah `NEXT_PUBLIC_USE_MOCK_API=false` di Sync 2, integrasi langsung menyambung.

**Step 0 — Kick-off & Repo (25 Nov)**
- [x] Rapikan struktur monorepo (`ml/`, `apps/api/`, `apps/web/`, `docker/postgres/`, `docs/`, `scripts/`).
- [x] Perbarui `.gitignore` (abaikan `.env`, `node_modules`, `.venv`, CSV besar; **jangan** abaikan `apps/api/app/models/*.joblib`) & `.dockerignore`.
- [x] Perbarui `.env.example` sesuai seluruh variabel `AGENTS.md` §8 (tanpa nilai rahasia).
- [x] Siapkan `docker-compose.yml` (layanan `db`), `docker-compose.dev.yml`, dan `Caddyfile` kerangka.
- [x] Verifikasi `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db` sehat dan bisa diakses `psql` *(terverifikasi lokal; schema 4 tabel & `npm run db:migrate` berjalan)*.
- [ ] Tentukan VPS + domain/subdomain dan arahkan DNS A-record sejak awal (propagasi TLS).

**Step 1 — Dataset & Training ML HRV (26–29 Nov)**
- [x] Unduh dataset HRV stres (SWELL-KW / WESAD) ke `ml/dataset/` dan audit distribusinya di `ml/column_mapping.md`.
- [x] Tentukan strategi label `stress_score` bebas *data leakage* (Strategi A atau hibrida/B).
- [x] Buat `ml/requirements.txt` (pin versi `scikit-learn`, `numpy`, `joblib`, `pandas`) & `.python-version`.
- [x] Buat `ml/train_model.py` + `ml/notebook.ipynb`: `cluster_scaler.joblib` + `kmeans_profile.joblib` (7 fitur numerik → `profile_map.json` + assert 4 profil unik).
- [x] Latih `rf_preprocessor.joblib` + `rf_stress.joblib` (8 fitur, `min_samples_leaf=5`) dan simpan evaluasi + `feature_ranges` ke `metrics.json`.
- [x] Jalankan sanity check (naik `rmssd_ms` & tidur menurunkan `stress_score`; 3 preset lolos) dan ekspor **6 artefak** ke `apps/api/app/models/`.

**Step 2 — FastAPI AI Service (30 Nov–4 Des)**
- [x] Buat `apps/api/requirements.txt` (versi paket identik dengan `ml/requirements.txt`) dan `apps/api/Dockerfile`.
- [x] Bangun `ml_service.py` (load 6 artefak via `lifespan`; hitung `stress_score`, `sympathetic_pct`/`parasympathetic_pct`, `risk_level` + safety override + konteks olahraga, `radar_metrics`, `top_triggers`).
- [x] Bangun `llm_service.py` (Gemini structured JSON `immediate_action` + 7 hari, model dari `GEMINI_MODEL`, timeout 15 dtk, retry 1x, cache preset).
- [x] Bangun `fallback_plans.py` (4 protokol statis per profil otonom, `source: "fallback"` + HTTP 200).
- [x] Bangun `rate_limit.py` (`X-Forwarded-For`), CORS dari `CORS_ORIGINS`, dan format error standar §7.1.
- [x] Tulis `pytest` menyeluruh (`34/34` lolos) dan verifikasi endpoint `/health`, `/api/v1/analyze`, `/simulate`, `/generate-plan` via `uvicorn` lokal.

**Step 3 — Docker Penuh, Caddy HTTPS & Staging VPS (5–8 Des)**
- [x] Lengkapi `apps/web/Dockerfile` (multi-stage, `standalone`, non-root) & `docker-compose.yml` 4 layanan (`db`, `api`, `web`, `caddy`).
- [x] Uji `docker compose up --build` lokal dengan `SITE_ADDRESS=:80` *(4 layanan sehat; `/`, `/auth`, `/api/auth/me`, dan `/ai/*` lewat Caddy terverifikasi)*.
- [x] Siapkan `scripts/backup_db.sh` (`pg_dump`) dan `scripts/deploy.sh`.
- [ ] Provision VPS (user non-root, SSH key, `ufw` 22/80/443, rotasi log Docker) & deploy staging.
- [ ] Verifikasi **HTTPS TLS aktif** (syarat mutlak izin webcam), `/ai/health` hijau, header `X-Forwarded-For` akurat, dan VPS tahan restart.

**Step 4–6 — Model Card, Uji & Final (9–18 Des)**
- [x] Tulis `docs/model_card.md` berdasarkan hasil nyata `metrics.json`, `profile_map.json`, dan formula POS rPPG.
- [ ] Uji *edge-case* batas rentang input API & skenario Gemini mati (fallback HTTP 200).
- [ ] Rekrut 3 penguji untuk validasi silang BPM & SUS bersama tim.
- [ ] Lengkapi bagian arsitektur, rPPG/ML, dan panduan deploy di `README.md`.
- [ ] Audit git history (nol rahasia/kunci), jalankan backup DB final sebelum submit, dan cek TLS masih valid.

---

#### B. Checklist Anggota 2 — *UI/UX, Edge rPPG Engine & Studio Biofeedback*
- **Folder milik A2:** `DESIGN.md`, `apps/web/src/lib/rppg/**`, `apps/web/src/app/{page.tsx,scan,breathe,settings}`, `components/{layout,ui,scanner,export}/**`, `src/data/**`, `app/globals.css`, `tailwind.config.*`, `public/**`.
- **Cara kerja paralel:** Di Step 1–2, A2 memakai `NEXT_PUBLIC_USE_MOCK_API=true` (`mockApi.ts`) saat pengembangan, dan setelah login tersambung langsung menyimpan via `remoteStorage` (`/api/data/scans`).

**Step 0 — Design Tokens & Dependensi rPPG (25 Nov)**
- [x] Terapkan token warna `DESIGN.md` §2.5 di `globals.css` (Kertas Udang + Obsidian Deep, kunci tema `cardiaedge:v1:theme`, skrip anti-FOUC).
- [x] Pasang font via `next/font` (`Plus Jakarta Sans`, `Inter`, `Playfair Display` italic, `JetBrains Mono` dengan `tabular-nums`).
- [x] Pasang dependensi `@mediapipe/tasks-vision`, `@techstark/opencv-js`, `chart.js`, `lucide-react`.
- [x] Buat halaman placeholder untuk `/`, `/auth`, `/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`.
- [x] Verifikasi `npm run build` & `npm run lint` bersih.

**Step 1 — UI Fondasi, Landing Page & rPPG DSP Engine (26–29 Nov)**
- [x] Bangun `components/layout` (`Navbar`, `Footer` berisi disclaimer non-diagnosis + jaminan *Zero-Video-Upload* + kredit visual) dan `LandingNavbar` adaptif.
- [ ] Bangun `components/ui` (`RiskBadge` ikon+teks sudah ada; lengkapi `Button`, `Card`, `StressGauge` SVG, `AutonomicBalanceBar`, `DisclaimerBanner`, `ProfessionalHelpCard`, `Skeleton`, `Toast`) — **tanpa hex hardcode**.
- [x] Siapkan `src/data/{demoPresets,sources,photoCredits}.ts` (semua statistik bersumber terverifikasi) & aset hero `.jpg` di `public/hero/`.
- [x] Bangun Landing `/` (`LandingNavbar`, `SmoothScrollProvider`, `PolpharmaHero`, `PolpharmaScrollSections`, `PolpharmaDataSections`, `prefers-reduced-motion`, Audit Ilmiah, 4 Profil Otonom, warm-up `GET /health`).
- [ ] Bangun `lib/rppg/faceMesh.ts` (`FaceLandmarker` mengunci ROI dahi & kedua pipi).
- [ ] Bangun `lib/rppg/posSignal.ts` (ekstraksi RGB + POS algorithm + resampling 30 Hz + bandpass 0.7–3.5 Hz).
- [ ] Bangun `lib/rppg/hrvMetrics.ts` (FFT + IBI + artifact rejection → `BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`, `irregular_rhythm_flag`) & `demoSignals.ts`.
- [ ] Tulis tes unit `posSignal.ts` & `hrvMetrics.ts` dan pastikan sinyal sintetis 60 BPM & 90 BPM terbaca dengan galat < 2 BPM.

**Step 2 — Halaman `/scan` & Live Chart.js Monitor (30 Nov–4 Des)**
- [ ] Bangun `PulseCamViewport` (video mirror, overlay ROI `--primary`, cincin progres 20 dtk, badge SQI & pesan cahaya/gerak).
- [ ] Bangun `LivePulseChart` memakai `Chart.js` (mutasi buffer langsung tanpa re-render React 30fps + tombol **Mode Proyektor**).
- [ ] Bangun `/scan` lengkap: pre-check konteks (`sleep_hours`, `caffeine_cups`, `activity_context`), 3 tombol **Simulasi Sinyal Demo**, penanganan izin kamera ditolak, dan cleanup `track.stop()` wajib saat selesai/pindah halaman.
- [ ] Hubungkan selesai scan → `api.analyze()` → `storage.saveScan()` → redirect `/dashboard`.

**Step 3 — Settings & Audit Responsif (5–8 Des)**
- [ ] Bangun `/settings` (toggle Mode Malam, toggle tampilkan overlay ROI Face Mesh, info Akun & Keluar, dialog konfirmasi "Hapus semua data saya" & "Hapus akun").
- [ ] Audit responsif di viewport `360px` & `1280px` untuk `/`, `/scan`, `/settings` dan tes izin kamera langsung di staging HTTPS (HP & laptop).

**Step 4–6 — Studio Napas, Export Kartu & Video Demo (9–18 Des)**
- [ ] Bangun `/breathe` (`BreathingPacer` berbasis timestamp untuk *Cyclic Sighing*, *Box 4-4-4-4*, *4-7-8*, `prefers-reduced-motion`, suara Web Audio default mati + volume, toggle opsional **Pantau Nadi Live**).
- [ ] Bangun `ExportCard` (`window.print()` rapi + opsional PNG `html-to-image`) dan koordinasikan pemasangannya di `/dashboard` bersama A3.
- [ ] Rekrut 3 penguji, poles UX kamera/cahaya, dan rekam **Video Demo** (unggah ke Google Drive, akses *viewer* aktif).

---

#### C. Checklist Anggota 3 — *Database PostgreSQL, Auth, StorageAdapter, Dashboard & Recovery*
- **Folder milik A3:** `docker/postgres/**`, `apps/web/src/server/**`, `apps/web/src/app/api/**`, `apps/web/src/lib/{types,constants,mockApi,api,storage,date,streak}.ts`, `apps/web/src/app/{auth,dashboard,recovery}/**`, `components/{charts,dashboard,recovery}/**`, `docs/user_testing.md`.
- **Cara kerja paralel:** Sebelum `StressGauge`/`RiskBadge` dari A2 selesai di merge, A3 memakai placeholder sederhana atau menunggu **Sync 1** saat komponen dasar A2 sudah masuk `main`.

**Step 0 — Kontrak Tipe, Mock API, Tanggal & Streak (25 Nov)**
- [x] Buat `apps/web/src/lib/types.ts` & `constants.ts` persis `rancangan.md` §7.4 (**kunci kontrak untuk A1 & A2**).
- [x] Buat `apps/web/src/lib/mockApi.ts` (respons realistis untuk 3 preset §4.5, `simulate`, dan `generatePlan`).
- [x] Buat `apps/web/src/lib/date.ts` (tanggal lokal `YYYY-MM-DD` tanpa konversi UTC).
- [x] Buat `apps/web/src/lib/streak.ts` (fungsi murni §4.6) + tes unit (log kosong, hari ini, kemarin, bolong 1 hari, lintas bulan).

**Step 1 — Skema PostgreSQL, Auth & StorageAdapter (26–29 Nov)**
- [x] Buat `docker/postgres/init.sql` persis `rancangan.md` §6 (idempoten, uji dijalankan ulang pada `docker compose up db`).
- [x] Bangun `server/db.ts` (`pg` Pool tunggal), `server/session.ts` (JWT HS256 `jose`, cookie `ce_session`), dan `server/ratelimit.ts`.
- [x] Bangun repository (`users.ts` sudah ada; lengkapi `scans`, `plans`, `logs`) dengan **SQL terparameter `$1, $2`** dan selalu memfilter `userId` dari sesi server.
- [x] Bangun Route Handlers `/api/auth/{register,login,logout,me}` (zod, `bcryptjs` cost 12, cek `Origin` & `Content-Type`, rate limit login, pesan error generik).
- [x] Bangun halaman `/auth` (tab Masuk/Daftar wajib login tanpa mode Tamu, validasi `?next=` path internal saja).
- [x] Bangun `lib/storage.ts` (`remoteStorage` via `/api/data/*`), `useSession()` (`useRequireAuth` guard), dan `lib/api.ts` (`NEXT_PUBLIC_USE_MOCK_API`, `AbortController`).

**Step 2 — Route Data, Dashboard & Recovery Coach (30 Nov–4 Des)**
- [x] Bangun Route Handlers `/api/data/scans`, `/api/data/scans/latest`, `/api/data/plans`, `/api/data/plans/{id}`, `/api/data/logs`, `/api/data/logs/{log_date}`.
- [x] Bangun `/dashboard`: Kartu Profil Otonom, pasang `StressGauge`, `AutonomicBalanceBar`, `RiskBadge`, `DisclaimerBanner`, `ProfessionalHelpCard` (dari A2), Grid Metrik HRV (`BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`, badge ritme tidak biasa), Radar Otonom & Grafik Tren 14 Hari (`Chart.js` + tabel `sr-only`), tombol "Scan Ulang", dan skeleton/empty/error state.
- [x] Bangun `/recovery`: panggil `api.generatePlan()` **sekali** bila plan belum ada, tampilkan **Kartu Aksi Seketika** (tombol ke `/breathe`), lencana sumber (`AI` / `Protokol standar`), checklist 7 hari persisten, form check-in harian tanggal lokal, dan streak tanpa shaming.
- [x] Di **Sync 2**, ubah `NEXT_PUBLIC_USE_MOCK_API=false` dan uji alur penuh lokal (User login).

**Step 3 — Privasi Hapus Data & Tes Isolasi (5–8 Des)**
- [x] Implementasikan `DELETE /api/data/me/data` & `DELETE /api/data/me`.
- [x] Tulis dan jalankan tes isolasi data lintas akun (user A tidak bisa membaca/mengubah/menghapus scan, plan, atau log milik user B).
- [x] Uji seluruh alur User login di URL staging **HTTPS** dan catat bug lintas folder sebagai handoff (dokumentasi di `docs/user_testing.md`).

**Step 4–6 — What-If Simulator, Validasi Silang & Final (9–18 Des)**
- [x] Bangun What-If Recovery Simulator di `/dashboard` (slider `sleep_hours`, `caffeine_cups`, target `rmssd_ms`, target `heart_rate_bpm` dari `INPUT_RANGES`, debounce 250 ms + `AbortController`, pengumuman `aria-live`, tombol Reset).
- [x] Pasang komponen `ExportCard` buatan A2 di `/dashboard` dan lakukan audit aksesibilitas.
- [ ] Rekrut 3–4 penguji; kompilasi data **8–10 responden** (perbandingan MAE BPM CardiaEdge vs pulse oximeter/smartwatch + skor SUS + kutipan anonim + perbaikan UI) ke `docs/user_testing.md`.
- [ ] Uji E2E final (< 30 dtk preset demo & scan kamera 20 dtk), lengkapi `README.md`, dan cek seluruh butir §15.

---

### 10.3 Checklist Wajib di Setiap Sync Point
- [ ] **Sync 0 (25 Nov malam):** `types.ts`, `constants.ts`, `mockApi.ts` ada di `main` [x]; `npm run build` hijau [x]; tinggal jalankan `docker compose up -d db` untuk verifikasi DB lokal.
- [x] **Sync 1 (29 Nov malam):** A1 punya 6 artefak `.joblib/.json`; A2 punya Landing + komponen UI + tes unit `lib/rppg` hijau; A3 punya `/auth` + `StorageAdapter` + DB `init.sql` jalan.
- [x] **Sync 2 (4 Des malam):** FastAPI `pytest` hijau; `/scan`, `/dashboard`, `/recovery` terhubung. **`NEXT_PUBLIC_USE_MOCK_API` diubah ke `false`** dan dites lokal full flow.
- [ ] **Sync 3 (8 Des malam):** Deploy VPS aktif di domain **HTTPS**; tes kamera langsung dari HP & laptop; tes isolasi user A vs B lulus.
- [ ] **Sync 4 (12 Des malam — Feature Freeze):** `/breathe`, `ExportCard`, What-If Simulator, `model_card.md` lengkap di `main` & staging.
- [ ] **Sync 5 (15 Des malam):** Data uji 8–10 orang (MAE BPM vs oximeter + skor SUS) masuk `docs/user_testing.md`; seluruh bug ditutup.

---

## 11. Roadmap Terpadu (25 Nov – 18 Des 2026)

| Step & Jadwal | A1 (AI HRV / Backend / Infra) | A2 (UI/UX & Edge rPPG) | A3 (Data / Auth / Dashboard / Coach) |
| :--- | :--- | :--- | :--- |
| **Step 0 — Kick-off**<br>*25 Nov* | Repo, `.env.example`, `docker-compose.yml` (db), `Caddyfile`, unduh dataset HRV, putuskan domain VPS | `globals.css` (DESIGN.md), install MediaPipe + OpenCV.js + Chart.js, route placeholder | `types.ts`, `constants.ts`, `mockApi.ts`, `date.ts`, `streak.ts` + tes unit |
| **Step 1 — Pondasi**<br>*26–29 Nov* | Audit dataset (`column_mapping.md`), `train_model.py` + `notebook.ipynb`, 6 artefak, provision VPS + DNS | Navbar, Footer, UI badges/gauges, Landing `/` + Hero, `lib/rppg/*` + tes unit DSP | `init.sql`, `server/*`, `/api/auth/*`, `/auth`, `storage.ts`, `api.ts` |
| **Step 2 — MVP Inti**<br>*30 Nov–4 Des* | FastAPI (`ml_service`, `llm_service`, `fallback_plans`), `pytest`, `Dockerfile` api | `/scan` (Face Mesh + Live Chart.js + SQI + Proyektor + 3 Demo Sinyal) | `/api/data/*`, `/dashboard`, `/recovery` + check-in + streak |
| **Step 3 — Staging HTTPS**<br>*5–8 Des* | `Dockerfile` web, compose penuh, Caddy **TLS HTTPS**, deploy staging, backup script | `/settings` (toggle Face Mesh + hapus data), audit responsif 360/1280 | Tes isolasi user A vs B, `DELETE /me/data` & `/me`, uji staging HTTPS |
| **Step 4 — Nilai Plus**<br>*9–12 Des* | `docs/model_card.md`, uji edge-case & Gemini mati | `/breathe` (Guided Breathing + Live Biofeedback nadi), `ExportCard` | What-If Recovery Simulator (debounce+abort), pasang `ExportCard`, audit a11y |
| **Step 5 — Validasi**<br>*13–15 Des* | Rekrut 3 penguji; tuning SQI/API bila perlu | Rekrut 3 penguji; poles UX kamera & error cahaya | Rekrut 3–4 penguji; rekap MAE BPM & SUS → `docs/user_testing.md` |
| **Step 6 — Final**<br>*16–18 Des* | README arsitektur/ML, audit git history, backup DB, cek TLS | **Video Demo** (Google Drive, live scan + proyektor + demo preset) | E2E final (< 30 dtk preset & 20 dtk kamera), lengkapi README, cek §15 |

**Aturan Feature Freeze:** setelah Sync 4 (12 Des malam), hanya perbaikan bug dan poles; tidak ada fitur baru.

---

## 12. Prompt Vibe Coding Step-by-Step (Lengkap Step 0 s.d. Step 6)

> Awali **setiap sesi** dengan Template Pembuka (`AGENTS.md` §7.1):
> *"Saya **Anggota {1|2|3}**, mengerjakan **Step {n} — {nama tugas}**. Baca `AGENTS.md`, `rancangan.md` (bagian {x}), dan `DESIGN.md` (jika menyentuh UI). Hanya ubah folder milik saya. Kerjakan bertahap, jalankan verifikasi, lalu beri catatan handoff."*

### Step 0 — Setup & Kontrak Awal (25 Nov)
- **Prompt 0A `[A1 — Repo & Compose]`:**
  > "Baca `AGENTS.md` dan `rancangan.md` (§2, §8). Rapikan struktur monorepo CardiaEdge (`ml/`, `apps/api/`, `apps/web/`, `docker/postgres/`, `docs/`, `scripts/`). Buat `.gitignore` (abaikan `.env`, `node_modules`, `.venv`, CSV besar di `ml/dataset/`, JANGAN abaikan `apps/api/app/models/*.joblib`), `.dockerignore`, `.env.example` memuat semua variabel `AGENTS.md` §8 (tanpa rahasia), `docker-compose.yml` awal berisi layanan `db` + `docker-compose.dev.yml`, dan `Caddyfile` kerangka. Verifikasi: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db` sehat dan `psql` terhubung."
- **Prompt 0B `[A2 — Web, Design Tokens & Dependensi rPPG]`:**
  > "Baca `AGENTS.md` §4–5.1 dan `DESIGN.md` (seluruhnya). Di `apps/web`, pasang `@mediapipe/tasks-vision`, `@techstark/opencv-js`, `chart.js`, `lucide-react`. Terapkan token `DESIGN.md` §2.5 di `globals.css` (mode terang Kertas Udang & mode gelap Obsidian Deep, kunci `cardiaedge:v1:theme`, skrip anti-FOUC), `next/font` (`Plus Jakarta Sans`, `Inter`, `Playfair Display` italic, `JetBrains Mono` `tabular-nums`), dan buat halaman placeholder untuk `/`, `/auth`, `/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`. Verifikasi: `npm run build` & `npm run lint` bersih."
- **Prompt 0C `[A3 — Kontrak, Mock, Tanggal & Streak]`:**
  > "Baca `rancangan.md` §4.5–4.6, §6, §7.4. Buat di `apps/web/src/lib`: `types.ts` & `constants.ts` persis §7.4; `mockApi.ts` (respons realistis untuk 3 preset §4.5 + simulate + recovery plan); `date.ts` (tanggal lokal `YYYY-MM-DD` tanpa UTC); `streak.ts` (fungsi murni §4.6) beserta tes unit (log kosong, hanya hari ini, hanya kemarin, bolong 1 hari, lintas bulan). Jangan sentuh folder anggota lain."

### Step 1 — Pondasi (26–29 Nov)
- **Prompt 1A `[A1 — Audit Dataset HRV]`:**
  > "Baca `rancangan.md` §5.1–5.2. Audit dataset HRV stres di `ml/dataset/` (lisensi, jumlah baris, distribusi `HR`, `RMSSD`, `SDNN`, `pNN50`, `LF_HF`, outlier, nilai hilang) dan isi `ml/column_mapping.md`. Rekomendasikan Strategi A (bebas leakage) atau hibrida/B beserta alasannya. Jangan menulis kode training dulu."
- **Prompt 1B `[A1 — Training Model HRV]`:**
  > "Sesuai `ml/column_mapping.md` dan `rancangan.md` §5.3, buat `ml/requirements.txt` (pin versi `scikit-learn`, `numpy`, `joblib`, `pandas`) dan `ml/train_model.py`: (1) `cluster_scaler.joblib` + `kmeans_profile.joblib` pada 7 fitur numerik dengan mapping profil otonom berbasis centroid z-score ke `profile_map.json` (+ assert 4 profil ↔ 4 cluster); (2) `rf_preprocessor.joblib` + `rf_stress.joblib` (`min_samples_leaf=5`) pada 8 fitur dengan evaluasi (R², MAE, 5-fold CV, baseline LinearRegression, permutation importance, `feature_ranges`) ke `metrics.json`; (3) sanity check peningkatan `rmssd_ms` (+20 ms) & tidur menurunkan `stress_score`, dan 3 preset lolos harapan. Ekspor 6 artefak ke `apps/api/app/models/` dan buat `ml/notebook.ipynb`."
- **Prompt 1C `[A2 — rPPG Edge DSP Engine]`:**
  > "Baca `rancangan.md` §4.2 dan `AGENTS.md` §5.1. Bangun `apps/web/src/lib/rppg/`: `faceMesh.ts` (`@mediapipe/tasks-vision` FaceLandmarker mengunci ROI dahi & pipi kiri/kanan), `posSignal.ts` (ekstraksi RGB + algoritma POS + resampling 30 Hz + filter bandpass 0.7–3.5 Hz), `hrvMetrics.ts` (deteksi puncak FFT + IBI + artifact rejection 300–1500 ms & ±20% median → `BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI 0–100`, `irregular_rhythm_flag`), `demoSignals.ts` (generator gelombang BVP sintetis untuk 3 preset). Tulis tes unit untuk `posSignal.ts` & `hrvMetrics.ts` yang membuktikan sinyal sinus 60 BPM & 90 BPM terbaca dengan galat < 2 BPM dan RMSSD/SDNN akurat."
- **Prompt 1D `[A2 — Komponen UI & Landing Page]`:**
  > "Baca `DESIGN.md` §1–4. Bangun `components/layout` (Navbar adaptif, Footer berisi disclaimer non-diagnosis + jaminan Zero-Video-Upload + kredit foto, `ThemeToggle`), `components/ui` (`Button`, `Card`, `RiskBadge`, `StressGauge` SVG, `AutonomicBalanceBar`, `DisclaimerBanner`, `ProfessionalHelpCard`, `Skeleton`, `Toast`), `data/{demoPresets,sources,photoCredits}.ts`, serta Landing `/` (hero `sticky top-0 h-[100svh]` dengan crossfade foto, scrim tipis, tombol Jeda, parallax desktop, Audit Ilmiah bersumber, 4 Arketipe Otonom, Cara Kerja rPPG, warm-up `GET /health`). Verifikasi kontras & layout 360px/1280px."
- **Prompt 1E `[A3 — PostgreSQL & Data Layer]`:**
  > "Baca `rancangan.md` §6–7 dan `AGENTS.md` §5.2. Buat `docker/postgres/init.sql` persis §6 (idempoten). Di `apps/web/src/server`: `db.ts` (pg Pool), `session.ts` (JWT HS256 `jose`, cookie `ce_session` httpOnly/sameSite lax/secure di prod), `ratelimit.ts`, dan repository `users`, `scans`, `plans`, `logs` — **semua query SQL terparameter dan memfilter `userId` dari sesi server**. Tulis tes isolasi yang membuktikan user A tidak bisa membaca/mengubah data user B. Verifikasi dengan `docker compose up db`."
- **Prompt 1F `[A3 — Auth, Storage & API Client]`:**
  > "Bangun Route Handlers `/api/auth/{register,login,logout,me}` (zod, bcryptjs cost 12, error generik saat login gagal, cek `Origin` & `Content-Type`, rate limit). Bangun `/auth` (tab Masuk/Daftar wajib login tanpa Mode Tamu, `?next=` path internal saja), `lib/storage.ts` (`StorageAdapter` §7.4 dengan `remoteStorage`), `useSession()` (`useRequireAuth`), proxy proteksi rute, dan `lib/api.ts` (memanggil FastAPI, mendukung `NEXT_PUBLIC_USE_MOCK_API`, `AbortController`). Verifikasi alur daftar→masuk→keluar & redirect halaman terproteksi."

### Step 2 — MVP Inti (30 Nov–4 Des)
- **Prompt 2A `[A1 — FastAPI ML HRV & Gemini]`:**
  > "Berdasarkan `rancangan.md` §5 & §7.2 dan `AGENTS.md` §5.3, bangun `apps/api` dengan versi paket identik `ml/requirements.txt`, `.python-version`, dan `Dockerfile` (§8.3): `ml_service.py` (load 6 artefak saat startup; stress score, Sympathetic/Parasympathetic %, risk level + safety override + konteks olahraga, radar §5.4, triggers §5.5), `llm_service.py` (Gemini structured JSON `immediate_action` + 7 hari, model dari env `GEMINI_MODEL`, timeout 15 dtk, retry 1x, cache), `fallback_plans.py` (4 protokol statis per profil otonom), `rate_limit.py` (`X-Forwarded-For`), CORS dari env, format error standar. Tulis `pytest` menyeluruh dan verifikasi dengan `curl`."
- **Prompt 2B `[A2 — Halaman /scan & Live Chart.js Monitor]`:**
  > "Baca `DESIGN.md` §4 & `rancangan.md` §3 F3, §4.2, §4.4. Bangun `/scan` & `components/scanner/`: pre-check konteks (`sleep_hours`, `caffeine_cups`, `activity_context`), `PulseCamViewport` (pratinjau mirror, overlay ROI dahi & pipi `--primary`, cincin progres 20 detik, badge SQI & pesan cahaya/gerak), `LivePulseChart` (grafik PPG `Chart.js` sliding-window mutasi langsung tanpa re-render React + tombol **Mode Proyektor**), 3 tombol **Simulasi Sinyal Demo**, penanganan izin kamera ditolak, dan cleanup `track.stop()` wajib. Setelah scan selesai → `api.analyze()` → `storage.saveScan()` → redirect `/dashboard`."
- **Prompt 2C `[A3 — Dashboard Biometrik]`:**
  > "Bangun `/dashboard` (acceptance F5): Kartu Profil Otonom, `StressGauge` & `AutonomicBalanceBar` (dari A2), Grid Metrik HRV (`BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`, badge `irregular_rhythm_flag` bila aktif), Radar Otonom & Grafik Tren 14 Hari (`Chart.js`, warna CSS variables, tabel alternatif `sr-only`), Top Triggers, `RiskBadge`, `DisclaimerBanner`, `ProfessionalHelpCard` (kondisional), tombol 'Scan Ulang'. Tangani skeleton/empty/error."
- **Prompt 2D `[A3 — Recovery Coach & Check-in]`:**
  > "Bangun `/recovery` (acceptance F6–F7): muat rencana untuk scan terbaru; jika belum ada panggil `api.generatePlan()` **sekali** lalu simpan via `storage.savePlan()`. Tampilkan **Kartu Aksi Seketika (3–5 menit)** dengan tombol 'Mulai di Studio Napas' → `/breathe`, lencana sumber (`Dibuat oleh AI` / `Protokol standar`), checklist 7 hari persisten, form check-in harian (tanggal lokal `lib/date.ts`), dan kalkulasi streak (`lib/streak.ts`) tanpa shaming."

### Step 3 — Staging HTTPS & Privasi (5–8 Des)
- **Prompt 3A `[A1 — Compose Penuh, Caddy HTTPS & Deploy VPS]`:**
  > "Baca `rancangan.md` §8. Lengkapi `apps/web/Dockerfile`, `docker-compose.yml` 4 layanan (`db`, `api`, `web`, `caddy`), `Caddyfile`, `scripts/backup_db.sh`, dan `scripts/deploy.sh`. Uji lokal `docker compose up --build`. Deploy ke VPS dengan domain **HTTPS** aktif (wajib untuk kamera!), verifikasi `/ai/health`, header `X-Forwarded-For`, backup DB, dan restart VPS."
- **Prompt 3B `[A2 — Settings & Audit Responsif]`:**
  > "Bangun `/settings`: toggle Mode Malam, preferensi tampilkan/sembunyikan overlay ROI Face Mesh, info akun & tombol Keluar, tombol 'Hapus semua data saya' + dialog konfirmasi (`storage.deleteAllData()`), 'Hapus akun' untuk User. Audit responsif 360px & 1280px untuk `/`, `/scan`, `/settings`, pastikan tanpa scroll horizontal & kamera bersih saat navigasi."
- **Prompt 3C `[A3 — Isolasi Data, Hapus Akun & Integrasi Staging]`:**
  > "Implementasikan `DELETE /api/data/me/data` & `/api/data/me`, lengkapi tes isolasi lintas user untuk semua endpoint data (`scans`, `plans`, `logs`), dan uji seluruh alur User login di URL staging HTTPS. Catat temuan lintas folder sebagai handoff."

### Step 4 — Nilai Plus & Model Card (9–12 Des)
- **Prompt 4A `[A1 — Model Card & Edge-Case API]`:**
  > "Tulis `docs/model_card.md` dari hasil nyata `metrics.json`, `profile_map.json`, `column_mapping.md`: sumber dataset HRV, ringkasan formula POS rPPG & keterbatasan jendela 20 detik, tabel centroid skala asli, metrik R²/MAE/CV/silhouette/baseline, rumus radar & simpatetik/parasimpatetik, batasan cahaya/kulit/non-diagnosis. Uji edge-case batas rentang & skenario Gemini mati."
- **Prompt 4B `[A2 — Breathing Biofeedback Studio & Export Card]`:**
  > "Bangun `/breathe` (F10: `BreathingPacer` berbasis timestamp untuk *Cyclic Sighing*, *Box 4-4-4-4*, *4-7-8*, `prefers-reduced-motion`, suara latar Web Audio default mati dengan slider volume, dan toggle opsional **Pantau Nadi Live** menggunakan engine rPPG mini di sudut layar) serta komponen `ExportCard` (F11: cetak rapi via `window.print()`, opsional PNG via `html-to-image`) untuk dipasang di `/dashboard` oleh A3."
- **Prompt 4C `[A3 — What-If Recovery Simulator & Pasang ExportCard]`:**
  > "Tambahkan What-If Recovery Simulator di `/dashboard` (acceptance F9: slider `sleep_hours`, `caffeine_cups`, target `rmssd_ms`, target `heart_rate_bpm` dari `INPUT_RANGES`, debounce 250 ms + `AbortController`, tampilkan skor baru, `delta_score`, perubahan Simpatetik/Parasimpatetik & profil di `aria-live`, tombol Reset, pertahankan hasil valid terakhir saat error). Pasang komponen `ExportCard` dari A2 di `/dashboard`."

### Step 5–6 — Validasi Silang BPM, Uji Pengguna & Final (13–18 Des)
- **Prompt 5 `[A3 + Tim — Validasi Silang BPM & SUS]`:**
  > "Rekap hasil uji dari 8–10 responden di `docs/user_testing.md`: (1) perbandingan BPM CardiaEdge vs pulse oximeter/smartwatch (hitung **MAE dalam BPM** dan kondisi cahaya); (2) skor rata-rata **SUS** (10 butir, rumus standar); (3) 2–3 kutipan asli (anonim) & perbaikan nyata yang diterapkan."
- **Prompt 6 `[Bersama — Audit Akhir & README Juri]`:**
  > "Audit seluruh repo: (1) `npm run build`, `npm run lint`, tes unit DSP, `pytest`, tes isolasi DB hijau; (2) cek Network tab memastikan **Zero-Video-Upload**; (3) responsif 360px, kontras aman, reduced-motion; (4) Gemini gagal → fallback HTTP 200; (5) nol rahasia di repo/git history; (6) `docker compose up -d --build` dari nol berjalan. Lengkapi `README.md` untuk juri dan finalisasi Video Demo."

---

## 13. Skrip Demo Juri (Layar Panggung & Uji Mandiri)

**A. Demo Panggung Final (Daya Ledak Live — ~60 detik):**
1. Buka `/scan` dan aktifkan **Mode Proyektor** di layar besar.
2. Minta 1 orang juri duduk di depan laptop berkamera (pastikan lampu wajah cukup; cek indikator SQI hijau).
3. Klik **Mulai Scan 20 Detik**: juri melihat kotak halus mengunci dahi/pipi dan grafik denyut jantungnya bergerak live di **Chart.js** tanpa kabel apa pun.
4. Selesai 20 detik → langsung tampil `BPM`, `RMSSD`, `Autonomic Stress Score`, dan keseimbangan Simpatetik vs Parasimpatetik juri → klik **Mulai Pernapasan 3 Menit** di `/breathe`.

**B. Jalur Uji Cepat Tanpa Kamera (< 30 detik):**
Buka `/` → **Mulai Scan 20 Detik** → klik preset **Mahasiswa Begadang (Simulasi Demo)** → lihat gelombang PPG mengalir cepat → langsung ke `/dashboard` → geser slider What-If *"tidur +2 jam, RMSSD +15 ms"* → buka `/recovery`.

---

## 14. Risk Register

| Risiko | Dampak | Mitigasi | Pemilik |
| :--- | :--- | :--- | :--- |
| Pencahayaan panggung redup / wajah bergerak saat demo juri | Sinyal rPPG berderau / BPM meleset | Indikator SQI real-time + panduan cahaya; siapkan lampu ring/layar putih lembut + tombol **Simulasi Sinyal Demo** instan | A2 |
| Kamera diblokir browser karena HTTP (bukan HTTPS) | `getUserMedia()` gagal di VPS | Caddy TLS HTTPS wajib aktif sejak Step 3; tes dari HP sebelum hari H | A1 |
| Frame rate HP/laptop lama turun (< 15 fps) | Resolusi HRV tidak stabil | Resampling uniform 30 Hz + turunkan resolusi canvas input ke 320×240/480×360 + batasi SQI | A2 |
| Bundle `@techstark/opencv-js` terlalu berat di mobile | Muat `/scan` lambat | Muat OpenCV.js / WASM secara *lazy* hanya di `/scan` (atau gunakan TypedArray POS DSP ringan sebagai jalur utama) | A2 |
| Kuota/limit Gemini saat demo | Protokol gagal dibuat | Cache preset + fallback 4 profil otonom (HTTP 200) | A1 |
| Kebocoran video/data pengguna | Pelanggaran privasi berat | Video 100% di browser; server hanya terima angka; tes isolasi `user_id` di DB | A2 & A3 |
| Anggota tidak bisa menjelaskan rPPG & ML saat Q&A | Nilai presentasi turun | Latihan 30 menit: skema 4 langkah POS rPPG, K-Means vs RF, dan `model_card.md` | Semua |

---

## 15. Checklist Kelengkapan Pengumpulan
- [ ] **Tautan Web HTTPS** valid di VPS, kamera berfungsi di laptop & HP, lolos uji setelah restart VPS.
- [ ] **GitHub Monorepo** publik & rapi: `apps/web`, `apps/api`, `ml`, `docker`, `docs`, `README.md`, `DESIGN.md`, `AGENTS.md`, `rancangan.md`, `.env.example` (tanpa `.env`/kunci).
- [ ] **Zero-Video-Upload** terverifikasi di Network tab browser (hanya angka JSON yang dikirim ke `/ai/*` & `/api/*`).
- [ ] **Demo Tanpa Kamera** berfungsi < 30 detik dengan 3 preset sinyal sintetis & fallback Gemini HTTP 200.
- [ ] **Disclaimer & Etika** tampil di `/scan`, `/dashboard`, footer; `ProfessionalHelpCard` muncul sesuai aturan; status selalu ikon + teks.
- [ ] **Validasi & Uji:** `npm run build`, `npm run lint`, tes unit DSP, `pytest`, tes isolasi DB hijau; MAE BPM & skor SUS tercatat jujur di `docs/user_testing.md`.
