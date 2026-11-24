# Rancangan Lengkap Aplikasi Web: DetoxNet (Revisi 5 — Tim 3 Orang, PostgreSQL + Docker + VPS)

> **Kompetisi:** Web Application Competition Techcomfest 2027
> **Tema:** *Champions of the Deep: Pioneer of Ultimate Tech Core* — **Sub-Tema 3:** *Smart Lifestyle & Digital Wellbeing* (SDG 3)
> **Format Tim:** 3 orang (A1 AI/Backend/Infra · A2 Frontend UI/UX · A3 Data/Auth/Integrasi)
> **Batas Pengumpulan:** 18 Desember 2026, 23.59 WIB (target internal 17 Des malam)

### Ringkasan Perubahan dari Revisi 4
| # | Perubahan | Alasan |
| :--- | :--- | :--- |
| 1 | **Supabase dihapus total** → PostgreSQL 16 mandiri (Docker) + Auth sendiri (bcrypt + JWT cookie) di Route Handlers Next.js | Selaras dengan `AGENTS.md` (VPS + Docker); sebelumnya rancangan masih memuat Supabase/Vercel/Render |
| 2 | Tabel `profiles` dihapus; streak dihitung dari `daily_logs` (satu implementasi di `lib/streak.ts`, dipakai Guest & User) | Mengurangi ketidakkonsistenan cache streak |
| 3 | Arsitektur 2 lapis: **FastAPI stateless** (ML+Gemini) dan **Next.js Route Handlers** (auth+data), Caddy menyatukan di satu origin (`/ai/*`) | Tanpa CORS/`NEXT_PUBLIC` rumit di produksi; API tidak pernah menyentuh DB |
| 4 | Visual mengikuti **`DESIGN.md` v2** (Kertas Udang & Botanical Calm); kontras diperbaiki | Palet lama (linen/teal) usang; beberapa token gagal WCAG |
| 5 | Ditambah: peta halaman, alur pengguna lengkap, *acceptance criteria* per fitur, kontrak API data, infra VPS, risk register, skrip demo | Agar agent bisa *vibe coding* tanpa menebak |
| 6 | `feature_ranges` di `metrics.json` + rentang slider simulator mengikuti rentang data latih | RF tidak bisa ekstrapolasi di luar data latih |
| 7 | Infra deploy → A1, `/settings` UI → A2 | Menyeimbangkan beban A3 |

---

## 1. Ringkasan Eksekutif & Solusi

### Permasalahan
Pengguna internet (terutama pelajar/mahasiswa) tahu *screen time* mereka tinggi, tetapi fitur bawaan gawai hanya menampilkan angka pasif tanpa menjelaskan **pola perilaku** maupun **langkah perbaikan yang realistis**.

### Solusi
Aplikasi web berbasis AI (*Machine Learning* + *Generative AI*) yang:
1. Menganalisis kebiasaan digital (screen time, media sosial, tidur, *late-night scrolling*, FOMO, stres, notifikasi, platform utama).
2. Mengelompokkan pengguna ke **Persona Digital** (K-Means) dan memprediksi **Digital Wellbeing Score 0–100** (Random Forest) dengan **Tingkat Risiko** berbasis aturan.
3. Menyusun **Rencana Detoks 7 Hari** (Gemini + fallback) yang dilacak lewat *Daily Check-in* & *Streak*.
4. Menyediakan **What-If Simulator** untuk melihat dampak perubahan kebiasaan pada skor secara *real-time*.

### Positioning & Batasan (wajib dikomunikasikan jujur)
- **Alat refleksi diri & edukasi, bukan diagnosis** kecanduan/gangguan mental.
- Skor = **indeks wellbeing digital** berbasis pola data, bukan ukuran klinis.
- Hasil berisiko tinggi mengarahkan pengguna ke bantuan profesional.

### Narasi & Desain
Metafora **"menyelam ke dalam kebiasaan digitalmu"** (Persona = penghuni kedalaman; Detox Plan = naik ke permukaan; Streak = napas panjang). Tampilan mengikuti **`DESIGN.md`**: hero fotografi sinematik full-bleed dengan parallax, palet Kertas Udang + Botanical Pine + Terracotta, dark mode "Obsidian Deep". Tidak ada stempel kompetisi di hero (hanya catatan kaki).

---

## 2. Arsitektur Sistem & Tech Stack

### 2.1 Diagram Arsitektur
```mermaid
flowchart LR
  B["Browser"] -->|"HTTPS"| C["Caddy: TLS + reverse proxy"]
  C -->|"/ai/*"| API["api: FastAPI (stateless)\nML joblib + Gemini"]
  C -->|"/*"| WEB["web: Next.js\nUI + Route Handlers"]
  WEB -->|"SQL terparameter"| DB[("db: PostgreSQL 16")]
  API -.->|"HTTPS"| G["Gemini API"]
```

### 2.2 Tanggung Jawab Tiap Layanan
| Layanan | Tugas | Menyentuh DB? | Tahu sesi login? |
| :--- | :--- | :--- | :--- |
| `api` (FastAPI) | `/analyze`, `/simulate`, `/generate-plan`, `/health` | Tidak | Tidak |
| `web` (Next.js) | Halaman UI + `/api/auth/*` + `/api/data/*` | Ya (`pg`) | Ya (cookie JWT) |
| `db` (PostgreSQL) | Penyimpanan `users, assessments, detox_plans, daily_logs` | — | — |
| `caddy` | TLS otomatis, routing `/ai/*` → api, selainnya → web | Tidak | Tidak |

### 2.3 Tech Stack
- **Web:** Next.js (App Router) + TypeScript strict + Tailwind CSS + Recharts + Lucide; server: `pg`, `bcryptjs`, `jose`, `zod`.
- **API/ML:** Python 3.11, FastAPI, Pydantic v2, scikit-learn, joblib, `google-genai`.
- **Infra:** Docker Compose, PostgreSQL 16, Caddy 2, VPS Linux.

### 2.4 Mode Pengguna
| Mode | Penyimpanan | Fitur |
| :--- | :--- | :--- |
| **Guest** | `localStorage` (`detoxnet:v1:*`) | Semua fitur, data hanya di browser ini |
| **User** (login) | PostgreSQL via `/api/data/*` | Semua fitur + riwayat lintas perangkat |

`StorageAdapter` (di `lib/storage.ts`) memiliki dua implementasi dengan antarmuka identik sehingga halaman tidak peduli sumber data.

---

## 3. Daftar Fitur & Acceptance Criteria

### A. MVP (Wajib Selesai Lebih Dulu)

**F1. Landing Page** *(A2)*
- Hero sinematik + parallax + navbar adaptif sesuai `DESIGN.md` §1; lembaran **Audit Ilmiah** (2–3 statistik bersumber), **Arketipe** (4 persona), Cara Kerja, CTA.
- ✅ CTA "Coba Demo" mengaktifkan mode Guest dan membuka `/assessment?demo=1`.
- ✅ Warm-up `GET /health` berjalan di latar belakang; tidak memblokir render.
- ✅ Footer memuat disclaimer "bukan diagnosis", kredit foto, dan catatan kompetisi.
- ✅ Hero lolos kontras, punya tombol jeda, dan statis saat `prefers-reduced-motion`.

**F2. Auth & Mode Guest** *(A3 logika, halaman `/auth` oleh A3)*
- Daftar (email, kata sandi ≥ 8 karakter, nama), Masuk, Keluar, "Lanjut sebagai Tamu".
- ✅ Email dinormalisasi huruf kecil; email ganda → `409 EMAIL_TAKEN` dengan pesan ramah.
- ✅ Gagal login → pesan generik "Email atau kata sandi salah" (`401`).
- ✅ Parameter `?next=` hanya menerima path internal (cegah *open redirect*).
- ✅ Sesi kedaluwarsa pada halaman terproteksi → arahkan ke `/auth` dengan pesan.

**F3. Digital Habit Assessment** *(A2)*
- 4 langkah: (1) screen time & media sosial, (2) tidur & late-night scrolling, (3) FOMO, stres, notifikasi, (4) platform utama + ringkasan.
- 3 preset "Isi Data Demo" di atas form (Mahasiswa Begadang · Pekerja Sibuk · Pengguna Seimbang).
- ✅ Validasi client konsisten dengan API (`social ≤ daily`, rentang `INPUT_RANGES`).
- ✅ Jawaban tidak hilang saat Kembali/Lanjut; tombol Kirim memiliki state *loading*.
- ✅ Kegagalan API → pesan ramah + "Coba lagi" tanpa kehilangan isian.
- ✅ Sukses → hasil disimpan (Guest: `localStorage`; User: `POST /api/data/assessments`) lalu redirect `/dashboard`.

**F4. AI Persona & Risk Analyzer** *(A1, ditampilkan di Dashboard)*
- Output: persona, skor, level risiko, radar, top triggers, `show_professional_help`, disclaimer.
- ✅ Hasil deterministik untuk input identik; radar/risk/triggers sesuai rumus §5.

**F5. Dashboard** *(A3)*
- Kartu Persona, `ScoreGauge`, Radar Chart, Top Triggers, `RiskBadge`, Line Chart progres, What-If Simulator, `DisclaimerBanner`, `ProfessionalHelpCard` (kondisional), tombol "Ulangi Penilaian".
- ✅ Tanpa assessment → *empty state* dengan CTA ke `/assessment`.
- ✅ Line Chart: sumbu X = tanggal lokal (14 hari terakhir), Y = jam layar aktual, garis acuan = screen time baseline; kosong → ajakan check-in.
- ✅ Grafik memiliki alternatif teks (`sr-only`).

**F6. AI Detox Coach (7 hari)** *(A3 UI, A1 API)*
- ✅ Membuka `/coach`: jika rencana untuk assessment terbaru sudah ada → tampilkan; jika belum → panggil `generate-plan` **sekali**, simpan, tampilkan.
- ✅ Lencana sumber: "Dibuat oleh AI" (`gemini`) atau "Rencana standar" (`fallback`).
- ✅ Tiap hari: judul, deskripsi, alternatif luring, estimasi menit, checkbox selesai (persisten).
- ✅ Gemini gagal → tetap tampil rencana fallback (HTTP 200), tanpa pesan error menakutkan.

**F7. Daily Check-in & Streak** *(A3)*
- Form: jam layar aktual (0–24), mood 1–5, catatan (≤ 500 karakter) + centang misi hari ini.
- ✅ Tanggal = **tanggal lokal perangkat** (`lib/date.ts`); check-in 00.00–06.59 WIB tidak jatuh ke hari kemarin.
- ✅ Satu log per hari (upsert): simpan ulang = memperbarui.
- ✅ Streak = hari berurutan berakhir hari ini atau kemarin; putus → pesan menyemangati, tanpa *shaming*.

**F8. Pengaturan & Privasi** *(A2 UI, A3 endpoint)*
- ✅ Toggle Mode Malam (tersimpan), info status Guest/akun, tombol "Hapus semua data saya" dengan dialog konfirmasi (User: `DELETE /api/data/me/data`; Guest: bersihkan `localStorage`), serta "Hapus akun" untuk User.

### B. Nilai Plus
**F9. What-If Simulator** *(A3)* — slider: screen time, media sosial, tidur, late-night scrolling, notifikasi.
- ✅ Rentang slider = `INPUT_RANGES` (sesuai data latih); auto-clamping `social ≤ daily`.
- ✅ Debounce 250 ms + `AbortController`; hasil terakhir valid dipertahankan saat error.
- ✅ Menampilkan skor baru, `delta_score`, perubahan level risiko & persona, tombol Reset; hasil diumumkan lewat `aria-live`.

**F10. Focus & Eye-Care Timer** *(A2)* — Pomodoro 25/5, pengingat 20-20-20, suara latar opsional.
- ✅ Timer berbasis timestamp (bukan hitung `setInterval`) agar akurat saat tab di-*throttle*.
- ✅ Setiap 20 menit fokus: ajakan istirahat mata 20 detik menatap ±6 meter.
- ✅ Suara latar (derau cokelat/*brown noise* dari Web Audio API, tanpa file audio) **default mati**, mulai hanya setelah klik pengguna, ada slider volume.

**F11. Export Kartu Persona** *(A2)* — kartu ringkas (persona, skor, risiko, 3 trigger, disclaimer).
- ✅ Utama: `window.print()` dengan stylesheet cetak rapi (tanpa dependensi). Opsional: PNG via `html-to-image`.
- ✅ Kartu tidak memuat data sensitif selain hasil analisis.

**F12. Dark Mode "Obsidian Deep"** *(A2)* — class-based, mengikuti sistem + toggle, tanpa *flash* saat muat.

---

## 4. Peta Halaman & Alur Pengguna Lengkap

### 4.1 Peta Halaman
| Route | Akses | Pemilik | Data yang dibaca | State wajib |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Publik | A2 | — | Loading hero, reduced-motion |
| `/auth` | Publik | A3 | — | Error form, loading submit |
| `/assessment` | Guest / User | A2 | Input terakhir (prefill ulang) | Loading submit, error API |
| `/dashboard` | Guest / User dengan assessment | A3 | Assessment terbaru, logs | Skeleton, **empty**, error |
| `/coach` | Guest / User dengan assessment | A3 | Plan, logs | Skeleton, **empty**, error |
| `/focus` | Publik | A2 | — | — |
| `/settings` | Guest / User | A2 | Mode, tema | Dialog konfirmasi |

**Aturan penjaga halaman:** tanpa mode (bukan Guest, tanpa sesi) → arahkan ke `/auth`. Mode ada tetapi belum ada assessment → `/dashboard` & `/coach` menampilkan *empty state* + CTA ke `/assessment`.

### 4.2 Alur Utama
```mermaid
flowchart TD
  A["Landing /"] -->|"Coba Demo"| B["Mode Guest"]
  A -->|"Masuk / Daftar"| C["/auth"]
  C --> D["Mode User"]
  B --> E["/assessment"]
  D --> E
  E -->|"Isi Data Demo atau manual"| F["POST /ai/api/v1/analyze"]
  F --> G["Simpan hasil: localStorage atau PostgreSQL"]
  G --> H["/dashboard"]
  H --> I["What-If Simulator -> /simulate"]
  H --> J["/coach"]
  J --> K["POST /ai/api/v1/generate-plan"]
  K --> L["Rencana 7 hari + check-in + streak"]
  L --> H
  H --> M["/focus"]
  H --> N["Export Kartu"]
  H --> O["/settings"]
```

### 4.3 Alur Data: Analisis & Penyimpanan
```mermaid
sequenceDiagram
  participant U as Pengguna
  participant W as Web (Next.js)
  participant A as API (FastAPI)
  participant D as PostgreSQL
  U->>W: Kirim assessment
  W->>A: POST /ai/api/v1/analyze
  A-->>W: persona, skor, risiko, radar, triggers
  alt Mode User
    W->>D: POST /api/data/assessments (Route Handler, user_id dari sesi)
  else Mode Guest
    W->>W: simpan ke localStorage
  end
  W-->>U: Redirect ke /dashboard
```

### 4.4 Alur Terperinci per Skenario

**Skenario 1 — Juri/Tamu (target < 30 detik)**
1. Buka `/` → klik **Coba Demo** (mode Guest aktif).
2. `/assessment?demo=1` → klik salah satu preset → form terisi → langkah 4 → **Kirim**.
3. API menganalisis (< 1–2 detik) → hasil disimpan lokal → `/dashboard`.
4. Geser slider What-If → skor berubah real-time.
5. Buka `/coach` → rencana 7 hari muncul (Gemini atau fallback) → centang misi, isi check-in.

**Skenario 2 — Pengguna Baru**
1. `/auth` → Daftar → sesi dibuat (cookie) → `/assessment`.
2. Isi manual 4 langkah → hasil tersimpan di PostgreSQL → `/dashboard`.
3. `/coach` → rencana dibuat & disimpan → check-in harian (tanggal lokal).

**Skenario 3 — Pengguna Kembali**
1. `/auth` → Masuk → `/dashboard` memuat assessment terbaru + logs.
2. Check-in hari ini → streak diperbarui → Line Chart bertambah.
3. "Ulangi Penilaian" → `/assessment` (prefill input terakhir) → assessment baru → rencana baru dibuat saat membuka `/coach` (rencana lama tetap tersimpan sebagai riwayat).

**Skenario 4 — Hapus Data**
`/settings` → "Hapus semua data saya" → dialog konfirmasi → (User) hapus `assessments` (cascade `detox_plans`) & `daily_logs`; (Guest) bersihkan kunci `detoxnet:v1:*` → kembali ke `/` dengan toast konfirmasi.

**Skenario 5 — Jalur Error**
| Kejadian | Perilaku UI |
| :--- | :--- |
| API AI mati / timeout | Pesan "Mesin AI sedang sibuk" + **Coba lagi**; isian form tetap |
| Gemini gagal/limit | Rencana fallback, lencana "Rencana standar" (bukan error) |
| `422` validasi | Pesan di dekat field terkait |
| `429` rate limit | "Terlalu banyak percobaan, coba lagi sebentar" |
| Sesi kedaluwarsa (`401`) | Arahkan ke `/auth?next=...` + pesan |
| `localStorage` ditolak | Banner "penyimpanan lokal tidak tersedia", fitur Guest dinonaktifkan secara anggun |

### 4.5 Algoritma Streak (`lib/streak.ts`, fungsi murni)
```text
input : himpunan log_date (YYYY-MM-DD lokal), today (YYYY-MM-DD lokal)
start : today jika ada log hari ini; selain itu kemarin jika ada log kemarin; selain itu streak = 0
current = jumlah hari berurutan mundur dari start selama log_date ada
longest = run berurutan terpanjang dalam seluruh log
```
Wajib ada tes unit (log kosong, hanya hari ini, hanya kemarin, bolong 1 hari, lintas pergantian bulan).

### 4.6 Preset Demo (`data/demoPresets.ts`, nilai awal)
| Preset | daily | social | sleep | late | fomo | stress | notif | platform | Harapan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Mahasiswa Begadang | 10.5 | 6.5 | 4.5 | 5 | 8 | 8 | 180 | TikTok | High/Severe |
| Pekerja Sibuk | 8.0 | 3.0 | 6.5 | 2 | 5 | 6 | 120 | YouTube | Moderate |
| Pengguna Seimbang | 3.5 | 1.5 | 7.5 | 0 | 3 | 3 | 40 | Instagram | Low |

> Nilai di atas awal. Setelah model dilatih, preset boleh disesuaikan agar **representatif**, tetapi **ambang risiko tidak boleh disetel diam-diam** hanya agar preset lolos (lihat §5.4).

---

## 5. Rancangan AI Modeling (`ml/`) — milik A1

### 5.1 Dataset & Pemetaan Kolom (LAKUKAN PERTAMA, Hari 1–2)
- **Kandidat 1:** [Social Media Addiction & Mental Wellbeing Dataset (Kaggle)](https://www.kaggle.com/datasets/harpartapsingh13/social-media-addiction-and-mental-wellbeing-dataset)
- **Kandidat 2:** [Social Media, Screen Time & Mental Health 2026 (Kaggle)](https://www.kaggle.com/datasets/uditjain13/social-media-screen-time-and-mental-health-2026)

**Langkah wajib:**
1. Unduh keduanya; cek **lisensi**, jumlah baris, distribusi, *missing values*, dan indikasi data sintetis (jika sintetis, catat jujur di `docs/model_card.md`).
2. **Jangan menggabungkan secara horizontal** dua dataset dari responden berbeda. Pilih **satu dataset utama** yang paling lengkap menutup fitur inti (`daily_screen_time_hours`, `social_media_hours`, `sleep_hours`, `stress_level`, `primary_platform`), lalu isi `ml/column_mapping.md`:

| Fitur form | Kolom dataset utama | Status (ada / proksi / sintesis berkorelasi) | Strategi |
| :--- | :--- | :--- | :--- |
| `daily_screen_time_hours` | … | … | … |
| `social_media_hours` | … | … | … |
| `sleep_hours` | … | … | … |
| `late_night_scrolling` | … | … | … |
| `fomo_score` | … | … | … |
| `stress_level` | … | … | … |
| `notifications_per_day` | … | … | … |
| `primary_platform` | … | … | … |

3. **Pendekatan hibrida** (jika ada kolom kosong): pertahankan kolom asli, **sintesis hanya kolom yang tidak ada** secara berkorelasi (mis. `late_night_scrolling` berkorelasi negatif dengan `sleep_hours`, positif dengan `social_media_hours`, + *Gaussian noise* terkontrol). Catat kolom asli vs sintesis.
4. Pastikan `social_media_hours ≤ daily_screen_time_hours` di seluruh data latih dan ada sampel kategori `Gaming` (screen time tinggi, media sosial rendah).
5. Dokumentasikan atribusi/lisensi dataset di README. Jangan commit CSV besar; simpan sampel kecil + cara unduh.
6. Jika kedua dataset tidak mencukupi, jalankan **Strategi B** (sintetis penuh) secara transparan.

### 5.2 Fitur Input Model (8 fitur) & Rentang
| Fitur | Tipe | Rentang | Catatan |
| :--- | :--- | :--- | :--- |
| `daily_screen_time_hours` | float | 0–18 | |
| `social_media_hours` | float | 0–16 | **≤ daily** (UI, API, DB) |
| `sleep_hours` | float | 2–12 | |
| `late_night_scrolling` | int | 0–5 | 0 = tidak pernah … 5 = setiap malam |
| `fomo_score` | int | 1–10 | |
| `stress_level` | int | 1–10 | |
| `notifications_per_day` | int | 10–300 | |
| `primary_platform` | enum | `TikTok`, `Instagram`, `YouTube`, `X/Twitter`, `Gaming` | |

### 5.3 Strategi Label `wellbeing_score` (jujur & bebas *data leakage*)
- **Strategi A (diutamakan):** bentuk skor dari kolom *outcome* yang **bukan** bagian dari 8 fitur input (mis. *addiction score*, *life satisfaction*, *sleep quality*, skor kesehatan mental terpisah): normalisasi min-max + penggabungan berbobot, mis. `wellbeing = 100 × (0.5·mental_norm + 0.3·(1 − addiction_norm) + 0.2·sleep_quality_norm)`.
  **Peringatan leakage:** jangan memakai fitur input (`stress_level`, `sleep_hours`, dll.) langsung di rumus target atau memakai kolom yang hanya turunan linear dari fitur input; hal itu menghasilkan R² palsu ≈ 0.99. Cek korelasi di `notebook.ipynb`.
- **Strategi B (fallback):** **indeks komposit berbasis literatur** (rekomendasi tidur 7–9 jam, batas screen time) + *noise* terkontrol; RF sebagai *surrogate model*.

**Catatan kejujuran (README & `model_card.md`):** pada Strategi B/hibrida, model mempelajari pola non-linier dari data/indeks komposit, **bukan kebenaran klinis**. Jangan mengklaim akurasi klinis.

### 5.4 Pipeline Model (Scikit-Learn)
1. **Persona Clustering** — `cluster_scaler.joblib` + `kmeans_persona.joblib`
   - Input: **7 fitur numerik** (tanpa `primary_platform`) distandarisasi; mencegah jarak Euclidean didominasi one-hot platform.
   - `KMeans(n_clusters=4, random_state=42, n_init=10)`. Justifikasi k=4: kurva *elbow* + *silhouette* untuk k=2..8 di notebook; jika metrik menolak, jelaskan *trade-off*.
   - **Mapping persona berdasarkan centroid z-score** (agar `notifications_per_day` tidak menenggelamkan `fomo_score`), greedy tanpa tumpang tindih, disimpan di `persona_map.json` beserta ringkasan dan centroid skala asli:

| Urutan | Persona | Aturan (ruang z-score) |
| :--- | :--- | :--- |
| 1 | **Late-Night Doomscroller** | `z(late_night_scrolling) − 0.5·z(sleep_hours)` tertinggi |
| 2 | **Notification Chaser** | dari sisa: `z(notifications_per_day) + z(fomo_score)` tertinggi |
| 3 | **Digital Overwhelmed** | dari sisa: `z(daily_screen_time_hours) + z(stress_level)` tertinggi |
| 4 | **Mindful Navigator** | cluster sisanya (paling seimbang) |

   Tambahkan `assert` bahwa keempat persona terpetakan ke empat cluster berbeda.

2. **Wellbeing Predictor** — `rf_preprocessor.joblib` + `rf_wellbeing.joblib`
   - Input: **8 fitur** (7 numerik `StandardScaler` + `primary_platform` `OneHotEncoder(handle_unknown="ignore")`).
   - `RandomForestRegressor(n_estimators=200, max_depth=10, min_samples_leaf=5, random_state=42)` (`min_samples_leaf=5` menjaga permukaan prediksi halus untuk simulator).
   - **Evaluasi** → `metrics.json`: split 80/20 + 5-fold CV; **R², MAE**; baseline `LinearRegression`; permutation importance; silhouette; **`feature_ranges`** (min/max tiap fitur data latih).
   - Skor dibulatkan 1 desimal, di-*clip* 0–100.
3. **Sanity Check otomatis (akhir `train_model.py`):**
   - **Monotonisitas:** memperbaiki kebiasaan secara nyata (screen time 10→5, tidur 5→7.5, late-night 4→1) menghasilkan `delta_score > 0`.
   - **3 preset demo** menghasilkan level risiko sesuai harapan.
   - Jika gagal: periksa data/label/fitur terlebih dahulu; **jangan** menyetel ambang diam-diam. Jika ambang tetap diubah, catat alasannya di `model_card.md`.
4. **Risk Level (deterministik):** `Low ≥ 75`, `Moderate 55–74.9`, `High 35–54.9`, `Severe < 35`. **Override keselamatan:** `stress_level ≥ 9` **dan** `sleep_hours < 4.5` → minimal `High`. `show_professional_help = true` jika hasil `Severe` **atau** `stress_level ≥ 9`.

### 5.5 Radar Metrics (0–100, makin tinggi makin baik; dihitung di `ml_service.py`, bukan ML)
```text
sleep_health     = 100 jika 7 ≤ sleep ≤ 9; selain itu max(0, 100 − 25 × jarak_ke_rentang_7_9)
screen_control   = 100 × (1 − min(1, 0.6·daily/14 + 0.4·social/10))
focus_stability  = 100 × (1 − min(1, 0.5·notif/200 + 0.5·fomo/10))
mental_calm      = 100 × (1 − (0.6·(stress−1)/9 + 0.4·late_night/5))
```
Dibulatkan ke bilangan bulat. Konstanta boleh dituning, tetapi catat di `model_card.md`.

### 5.6 Top Trigger Factors (maks 3, urut berdasarkan seberapa jauh melampaui ambang)
| Kondisi | Teks |
| :--- | :--- |
| `late_night_scrolling ≥ 4` | "Sering scrolling larut malam" |
| `sleep_hours < 7` | "Jam tidur di bawah rekomendasi 7 jam" |
| `daily_screen_time_hours ≥ 8` | "Durasi layar harian sangat tinggi" |
| `social_media_hours ≥ 4` | "Waktu media sosial melebihi 4 jam" |
| `notifications_per_day ≥ 120` | "Notifikasi sangat sering mengganggu" |
| `fomo_score ≥ 7` | "FOMO tinggi mendorong cek ponsel berulang" |
| `stress_level ≥ 7` | "Tingkat stres tinggi" |

Tidak ada kondisi terpenuhi → "Kebiasaan digitalmu relatif seimbang".

### 5.7 Generative AI — AI Detox Coach (`llm_service.py`)
- **Model:** env `GEMINI_MODEL` (default `gemini-2.5-flash`) via `google-genai`.
- **Input prompt:** persona, `wellbeing_score`, `risk_level`, `primary_platform`, `top_triggers`, `late_night_scrolling`, `sleep_hours`.
- **Aturan prompt:** Bahasa Indonesia; suportif & non-menghakimi; **tanpa diagnosis/klaim medis/saran obat**; aktivitas realistis untuk pelajar/mahasiswa; progres bertahap (hari 1 ringan → hari 7 konsolidasi); 5–45 menit; disesuaikan platform utama.
- **Output:** JSON Array **tepat 7 objek** (`day` 1–7 unik, `title`, `description`, `offline_alternative`, `estimated_minutes`); validasi Pydantic; gagal → retry 1x → **fallback**.
- **Fallback (`fallback_plans.py`):** 1 rencana berkualitas per persona (4 rencana), sedikit disesuaikan platform; `source: "fallback"`.
- **Cache & rate limit:** cache in-memory berdasarkan hash input; 10 req/menit/IP.
- **Keamanan prompt:** input yang masuk ke prompt hanya field terstruktur tervalidasi (bukan teks bebas pengguna), sehingga tidak ada celah *prompt injection* dari catatan check-in.

---

## 6. Desain Database (PostgreSQL 16 mandiri)

Simpan di `docker/postgres/init.sql` (dieksekusi otomatis saat volume baru dibuat). Skrip **idempoten**. Catatan: `init.sql` hanya berjalan pada inisialisasi volume pertama; untuk mengulang dari nol di dev gunakan `docker compose down -v`.

```sql
-- 1. USERS (auth buatan sendiri; password disimpan sebagai hash bcrypt)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  full_name text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists users_email_lower_idx on public.users (lower(email));

-- 2. ASSESSMENTS (input + hasil AI)
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  daily_screen_time_hours numeric not null check (daily_screen_time_hours between 0 and 18),
  social_media_hours numeric not null check (social_media_hours between 0 and 16),
  sleep_hours numeric not null check (sleep_hours between 2 and 12),
  late_night_scrolling int not null check (late_night_scrolling between 0 and 5),
  fomo_score int not null check (fomo_score between 1 and 10),
  stress_level int not null check (stress_level between 1 and 10),
  notifications_per_day int not null check (notifications_per_day between 10 and 300),
  primary_platform text not null
    check (primary_platform in ('TikTok','Instagram','YouTube','X/Twitter','Gaming')),
  check (social_media_hours <= daily_screen_time_hours),
  persona_id int not null,
  persona_name text not null,
  persona_summary text not null,
  wellbeing_score numeric not null check (wellbeing_score between 0 and 100),
  risk_level text not null check (risk_level in ('Low','Moderate','High','Severe')),
  radar_metrics jsonb not null default '{}'::jsonb,
  top_triggers jsonb not null default '[]'::jsonb,
  show_professional_help boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_assessments_user_created
  on public.assessments (user_id, created_at desc);

-- 3. DETOX_PLANS (7 baris per assessment)
create table if not exists public.detox_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  day_number int not null check (day_number between 1 and 7),
  title text not null,
  description text not null,
  offline_alternative text not null,
  estimated_minutes int not null default 15 check (estimated_minutes between 1 and 120),
  source text not null default 'gemini' check (source in ('gemini','fallback')),
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (assessment_id, day_number)
);

-- 4. DAILY_LOGS (frontend mengirim tanggal LOKAL YYYY-MM-DD)
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  log_date date not null,
  actual_screen_time_hours numeric not null check (actual_screen_time_hours between 0 and 24),
  mood_score int check (mood_score between 1 and 5),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);
```

**Catatan desain**
- **Isolasi data** dijamin di lapisan aplikasi: semua query repository memfilter `user_id` dari sesi server + tes lintas user (lihat `AGENTS.md` §5.2). RLS PostgreSQL = opsional hardening.
- **Streak** tidak disimpan; dihitung dari `daily_logs` (`lib/streak.ts`).
- **Satu rencana per assessment** (`unique (assessment_id, day_number)`); assessment baru → rencana baru.
- **Hapus data:** `delete from assessments where user_id=$1` (cascade ke `detox_plans`) + `delete from daily_logs where user_id=$1`. **Hapus akun:** `delete from users where id=$1` (cascade semua).

---

## 7. Kontrak API

### 7.1 Format Error Standar (semua layanan)
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Jam media sosial tidak boleh melebihi total screen time." } }
```
Kode umum: `VALIDATION_ERROR` 422 · `RATE_LIMITED` 429 · `UNAUTHENTICATED` 401 · `INVALID_CREDENTIALS` 401 · `EMAIL_TAKEN` 409 · `NOT_FOUND` 404 · `MODEL_NOT_READY` 503 · `INTERNAL_ERROR` 500. Pesan dalam Bahasa Indonesia.

### 7.2 FastAPI — AI Service (`/ai/*` di produksi; `http://localhost:8000` di dev) — milik A1
`AnalysisInput`:
```json
{ "daily_screen_time_hours": 9.5, "social_media_hours": 5.0, "sleep_hours": 5.5,
  "late_night_scrolling": 4, "fomo_score": 8, "stress_level": 7,
  "notifications_per_day": 140, "primary_platform": "TikTok" }
```
Validasi: rentang §5.2, `social ≤ daily`, enum platform.

**`GET /health`** → `{ "status":"ok", "models_loaded":true, "model_version":"2026-12-01", "llm_configured":true }`

**`POST /api/v1/analyze`** — Request: `AnalysisInput`. Response 200:
```json
{ "persona_id": 1, "persona_name": "Late-Night Doomscroller",
  "persona_summary": "Kebiasaan scrolling larut malam mengurangi durasi tidur dan meningkatkan kelelahan mental.",
  "wellbeing_score": 44.5, "risk_level": "High",
  "radar_metrics": { "sleep_health": 63, "screen_control": 21, "focus_stability": 25, "mental_calm": 42 },
  "top_triggers": ["Sering scrolling larut malam","Jam tidur di bawah rekomendasi 7 jam","Durasi layar harian sangat tinggi"],
  "show_professional_help": false,
  "disclaimer": "Hasil ini adalah refleksi diri, bukan diagnosis medis." }
```
> `persona_id` = indeks cluster internal; **UI memakai `persona_name`**. Nilai radar contoh hanya ilustrasi.

**`POST /api/v1/simulate`** — hanya inferensi ML (tanpa LLM), target < 100 ms.
Request: `{ "baseline": AnalysisInput, "modified": AnalysisInput }`. Response 200:
```json
{ "baseline": { "wellbeing_score": 44.5, "risk_level": "High", "persona_name": "Late-Night Doomscroller" },
  "modified": { "wellbeing_score": 58.2, "risk_level": "Moderate", "persona_name": "Notification Chaser",
                "radar_metrics": { "sleep_health": 100, "screen_control": 38, "focus_stability": 30, "mental_calm": 55 } },
  "delta_score": 13.7, "risk_changed": true }
```

**`POST /api/v1/generate-plan`** — Request:
```json
{ "input": { "...AnalysisInput..." },
  "analysis": { "persona_name": "Late-Night Doomscroller", "wellbeing_score": 44.5, "risk_level": "High",
                "top_triggers": ["Sering scrolling larut malam","Jam tidur di bawah rekomendasi 7 jam"] } }
```
Response 200:
```json
{ "source": "gemini",
  "plan": [ { "day": 1, "title": "Jam Malam Layar 30 Menit",
              "description": "Mulai dengan menjauhkan ponsel 30 menit sebelum tidur agar otak punya waktu bersiap istirahat.",
              "offline_alternative": "Baca buku fisik atau tulis 3 hal yang disyukuri hari ini.",
              "estimated_minutes": 30 } ] }
```
`plan` = tepat 7 objek. `source` ∈ `"gemini" | "fallback"`. Gemini gagal → **tetap HTTP 200** dengan `source:"fallback"`.

### 7.3 Next.js Route Handlers — Auth & Data (`/api/*`) — milik A3
Semua endpoint `/api/data/*` memerlukan cookie sesi (`dn_session`); tanpa sesi → `401 UNAUTHENTICATED`. `user_id` **selalu** dari sesi server.

| Method & Path | Body / Query | Respons |
| :--- | :--- | :--- |
| `POST /api/auth/register` | `{email, password, full_name}` | `201 {user}` + set cookie · `409 EMAIL_TAKEN` |
| `POST /api/auth/login` | `{email, password}` | `200 {user}` + set cookie · `401 INVALID_CREDENTIALS` · `429` |
| `POST /api/auth/logout` | — | `204` + hapus cookie |
| `GET /api/auth/me` | — | `200 {user}` · `401` |
| `POST /api/data/assessments` | `{input, result}` | `201 {assessment: StoredAssessment}` |
| `GET /api/data/assessments/latest` | — | `200 {assessment \| null}` |
| `GET /api/data/assessments` | `?limit=10` | `200 {assessments: StoredAssessment[]}` (riwayat) |
| `POST /api/data/plans` | `{assessment_id, source, plan: PlanDay[7]}` | `201 {plan: StoredPlan}`; idempoten: bila sudah ada untuk assessment → `200` rencana yang ada |
| `GET /api/data/plans` | `?assessment_id=` | `200 {plan: StoredPlan \| null}` |
| `PATCH /api/data/plans/{id}` | `{is_completed}` | `200 {day: StoredPlanDay}` |
| `PUT /api/data/logs/{log_date}` | `{actual_screen_time_hours, mood_score?, notes?}` | `200 {log: DailyLog}` (upsert; `log_date` = tanggal lokal) |
| `GET /api/data/logs` | — | `200 {logs: DailyLog[]}` (urut naik, maks 400) |
| `DELETE /api/data/me/data` | — | `204` (hapus assessments, plans, logs) |
| `DELETE /api/data/me` | — | `204` + hapus cookie (hapus akun) |

Catatan: hasil analisis (`result`) berasal dari klien; hanya memengaruhi data milik pengguna itu sendiri, sehingga diterima setelah divalidasi `zod` (rentang & enum).

### 7.4 Tipe TypeScript Bersama (`apps/web/src/lib/types.ts` & `constants.ts`)
```ts
export type RiskLevel = "Low" | "Moderate" | "High" | "Severe";
export type Platform = "TikTok" | "Instagram" | "YouTube" | "X/Twitter" | "Gaming";
export type UserMode = "guest" | "user";

export interface AnalysisInput {
  daily_screen_time_hours: number; social_media_hours: number; sleep_hours: number;
  late_night_scrolling: number; fomo_score: number; stress_level: number;
  notifications_per_day: number; primary_platform: Platform;
}
export interface RadarMetrics { sleep_health: number; screen_control: number; focus_stability: number; mental_calm: number }
export interface AnalysisResult {
  persona_id: number; persona_name: string; persona_summary: string; wellbeing_score: number;
  risk_level: RiskLevel; radar_metrics: RadarMetrics; top_triggers: string[];
  show_professional_help: boolean; disclaimer: string;
}
export interface SimulateResponse {
  baseline: { wellbeing_score: number; risk_level: RiskLevel; persona_name: string };
  modified: { wellbeing_score: number; risk_level: RiskLevel; persona_name: string; radar_metrics: RadarMetrics };
  delta_score: number; risk_changed: boolean;
}
export interface PlanDay { day: number; title: string; description: string; offline_alternative: string; estimated_minutes: number }
export interface DetoxPlanResponse { source: "gemini" | "fallback"; plan: PlanDay[] }
export interface StoredAssessment { id: string; created_at: string; input: AnalysisInput; result: AnalysisResult }
export interface StoredPlanDay extends PlanDay { id: string; is_completed: boolean; completed_at: string | null }
export interface StoredPlan { assessment_id: string; source: "gemini" | "fallback"; days: StoredPlanDay[] }
export interface DailyLog { log_date: string; actual_screen_time_hours: number; mood_score: number | null; notes: string | null }
export interface ApiError { error: { code: string; message: string } }

// constants.ts — harus sama dengan feature_ranges data latih
export const INPUT_RANGES = {
  daily_screen_time_hours: { min: 0, max: 18, step: 0.5 },
  social_media_hours:      { min: 0, max: 16, step: 0.5 },
  sleep_hours:             { min: 2, max: 12, step: 0.5 },
  late_night_scrolling:    { min: 0, max: 5,  step: 1 },
  fomo_score:              { min: 1, max: 10, step: 1 },
  stress_level:            { min: 1, max: 10, step: 1 },
  notifications_per_day:   { min: 10, max: 300, step: 10 },
} as const;
```
Antarmuka penyimpanan:
```ts
export interface StorageAdapter {
  saveAssessment(input: AnalysisInput, result: AnalysisResult): Promise<StoredAssessment>;
  getLatestAssessment(): Promise<StoredAssessment | null>;
  getPlan(assessmentId: string): Promise<StoredPlan | null>;
  savePlan(assessmentId: string, res: DetoxPlanResponse): Promise<StoredPlan>;
  setMissionCompleted(planDayId: string, done: boolean): Promise<StoredPlanDay>;
  upsertLog(log: DailyLog): Promise<DailyLog>;
  listLogs(): Promise<DailyLog[]>;
  deleteAllData(): Promise<void>;
}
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
Pastikan header `X-Forwarded-For` ditetapkan oleh Caddy (default-nya tidak mempercayai header dari klien) sehingga rate limiter FastAPI akurat.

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

### 8.4 Checklist Provisioning VPS
1. Pilih VPS (≥ 2 GB RAM atau tambah swap 2 GB) dan **domain/subdomain**; arahkan A-record ke IP VPS **sejak awal** (propagasi DNS & penerbitan TLS butuh waktu).
2. Buat user non-root, login SSH dengan key, nonaktifkan login password, aktifkan `ufw` (22/80/443).
3. Pasang Docker Engine + Compose plugin; atur rotasi log (`max-size`).
4. Clone repo, buat `.env` di server (nilai rahasia **tidak** di git), `docker compose up -d --build`.
5. Verifikasi: `docker compose ps` (semua *healthy*), `https://DOMAIN/ai/health`, halaman utama, alur demo end-to-end.
6. Jalankan `scripts/backup_db.sh` (`pg_dump`) sebelum deploy besar dan sebelum submit; simpan salinan di luar VPS.
7. Prosedur update: `git pull && docker compose up -d --build`; rollback: checkout commit sebelumnya lalu ulangi.

---

## 9. Dampak & Bukti (untuk penilaian juri & video)
1. **Statistik bersumber (`data/sources.ts`):** 2–3 data valid (WHO kesehatan mental remaja, DataReportal/APJII durasi internet Indonesia, studi tidur & layar). Catat sumber, tahun, tautan; **verifikasi angka langsung dari sumber** sebelum dipakai.
2. **Uji pengguna (8–10 orang, pelajar/mahasiswa):** tiap anggota menguji 3–4 responden pada alur Assessment → Dashboard → Coach, isi **SUS** (10 butir) + 2 pertanyaan terbuka. Rekap di `docs/user_testing.md`: skor SUS rata-rata (rumus SUS standar), 2–3 kutipan asli, perbaikan yang benar-benar diterapkan. Dapatkan persetujuan responden dan anonimkan data.
3. **Model Card (`docs/model_card.md`):** sumber dataset (asli/hibrida/sintetis), asal label & mitigasi leakage, tabel centroid persona (skala asli), metrik (R², MAE, CV, silhouette, baseline), feature importance, rumus radar/risk, batasan (bukan diagnosis, sampel terbatas, bias budaya/usia).
4. **Dampak SDG 3:** alur "kesadaran → pola → aksi → kebiasaan"; mendorong tidur cukup dan pengurangan stres digital.

---

## 10. Roadmap Step-by-Step (24 Nov – 18 Des 2026)

| Step & Jadwal | A1 (AI / Backend / Infra) | A2 (Frontend UI/UX) | A3 (Data / Auth / Integrasi) | Sync Point |
| :--- | :--- | :--- | :--- | :--- |
| **Step 0 — Kick-off**<br>*24 Nov* | Repo monorepo, `.gitignore`, `.env.example`, `docker-compose.yml` (db) + `Caddyfile` kerangka; unduh dataset; **putuskan VPS & domain** | Init Next.js + Tailwind + `next/font` + token `DESIGN.md` + dark mode class | `types.ts`, `constants.ts`, `mockApi.ts`, `date.ts`, `streak.ts` (+ tes unit) | **Sync 0 (24 Nov malam):** semua `git pull`; A2 & A3 bisa kerja paralel dengan mock |
| **Step 1 — Pondasi**<br>*25–28 Nov* | Audit dataset → `column_mapping.md`; `train_model.py` + notebook; 6 artefak + sanity check lolos; **provision VPS + DNS** | Layout (Navbar adaptif, Footer), komponen UI (`Button`, `Card`, `RiskBadge`, `DisclaimerBanner`, `ProfessionalHelpCard`, `ScoreGauge`), `data/*`, **Landing + Hero parallax** | `docker/postgres/init.sql`, `server/db.ts`, `session.ts`, repository, Route Handlers auth, `/auth`, `storage.ts` (guest+remote), `api.ts` | **Sync 1 (28 Nov malam):** merge ke `main`; model siap, Landing & Auth/Storage jalan |
| **Step 2 — MVP inti**<br>*29 Nov–3 Des* | FastAPI (`ml_service`, `llm_service`, `fallback_plans`, rate limit, cache), `pytest`, `Dockerfile` api | `/assessment` 4 langkah + 3 preset + validasi | Route Handlers data (`assessments`, `plans`, `logs`), `/dashboard` (Persona, Gauge, Radar, Triggers, Line Chart), `/coach` + check-in + streak | **Sync 2 (3 Des malam):** `USE_MOCK_API=false`; uji alur penuh lokal (Guest & User) |
| **Step 3 — Staging VPS & Privasi**<br>*4–7 Des* | `Dockerfile` web, compose penuh, Caddy + TLS, deploy staging VPS, uji `X-Forwarded-For`, backup script | `/settings` (UI + dialog hapus), audit responsif 360/1280, state loading/empty/error | Tes isolasi user A vs B, `DELETE /me/data` & `/me`, integrasi staging tanpa error | **Sync 3 (7 Des malam):** URL staging publik hidup; dites dari HP masing-masing |
| **Step 4 — Nilai Plus & Model Card**<br>*8–12 Des* | `model_card.md`, uji edge-case & Gemini mati | `/focus`, Export Kartu, poles visual & kontras | What-If Simulator (clamp+debounce+abort), audit aksesibilitas dashboard/coach | **Sync 4 (12 Des malam — Feature Freeze):** semua fitur selesai & ter-deploy |
| **Step 5 — Uji Pengguna & Perbaikan**<br>*13–15 Des* | Rekrut 3 penguji; perbaiki API/ML/prompt | Rekrut 3 penguji; perbaiki UI/UX/kontras | Rekrut 3–4 penguji; kompilasi SUS → `user_testing.md` | **Sync 5 (15 Des malam):** bug beres, SUS terdokumentasi |
| **Step 6 — Final & Submit**<br>*16–18 Des* | Bagian arsitektur & metodologi di README; audit git history (tanpa rahasia); backup DB; pastikan TLS valid | **Video Demo** (Google Drive, akses viewer aktif) | E2E final (3 preset < 30 dtk, Gemini gagal, VPS restart), lengkapi README, cek checklist §14 | **Submit 17 Des malam** (buffer 24 jam) + latihan Q&A 30 menit |

**Aturan Feature Freeze:** setelah Sync 4, hanya perbaikan bug dan poles; tidak ada fitur baru.

---

## 11. Prompt Vibe Coding Step-by-Step (Per Anggota)

> Awali **setiap sesi** dengan Template Pembuka (`AGENTS.md` §7.1), pastikan `git pull origin main` dan branch sesuai prefix peran. Akhiri tiap tugas dengan catatan handoff.

### Step 0 — Setup (24 Nov)

**Prompt 0A `[A1 — Repo, Compose & Env]`**
> "Baca `AGENTS.md` dan `rancangan.md` (§2, §8). Inisialisasi struktur monorepo sesuai `AGENTS.md` §4 (`ml/`, `apps/api/`, `apps/web/`, `docker/postgres/`, `docs/`, `scripts/`). Buat `.gitignore` (abaikan `.env`, `node_modules`, `.venv`, CSV besar di `ml/dataset/`, tetapi JANGAN abaikan `apps/api/app/models/*.joblib`), `.dockerignore`, `.env.example` memuat seluruh variabel `AGENTS.md` §8 (tanpa nilai rahasia), `docker-compose.yml` awal berisi layanan `db` + `docker-compose.dev.yml`, dan `Caddyfile` kerangka. Verifikasi: `docker compose up db` sehat dan `psql` bisa terhubung."

**Prompt 0B `[A2 — Next.js & Design Tokens]`**
> "Baca `AGENTS.md` §5.1 & §6 dan `DESIGN.md` (seluruhnya). Di `apps/web`, inisialisasi Next.js (App Router, TypeScript strict, Tailwind, `output: 'standalone'`) dengan `lucide-react` dan `recharts`. Terapkan token `DESIGN.md` §2.5 di `globals.css` + mapping Tailwind (`bg-bg`, `text-ink`, dst.), font via `next/font` (Plus Jakarta Sans, Inter, Playfair Display italic, JetBrains Mono), dark mode berbasis class + skrip anti-*flash*, dan `prefers-reduced-motion`. Buat halaman placeholder untuk tiap route. Verifikasi: `npm run build` & `npm run lint` bersih."

**Prompt 0C `[A3 — Kontrak, Mock, Tanggal & Streak]`**
> "Baca `rancangan.md` §4.5, §6, §7. Buat di `apps/web/src/lib`: `types.ts` & `constants.ts` persis §7.4; `mockApi.ts` (respons realistis untuk 3 preset di §4.6 + simulate + plan 7 hari); `date.ts` (tanggal lokal `YYYY-MM-DD` tanpa UTC); `streak.ts` (fungsi murni §4.5) beserta tes unit (log kosong, hanya hari ini, hanya kemarin, bolong 1 hari, lintas bulan). Jangan menyentuh folder anggota lain."

### Step 1 — Pondasi (25–28 Nov)

**Prompt 1A `[A1 — Audit Dataset]`**
> "Baca `rancangan.md` §5.1–5.3. Audit dataset Kaggle di `ml/dataset/` (baris, distribusi, nilai hilang, indikasi data sintetis, lisensi). Jangan *merge* horizontal; pilih 1 dataset utama dan isi `ml/column_mapping.md` (asli/proksi/sintesis berkorelasi). Rekomendasikan Strategi A (bebas leakage) atau B beserta alasan. Jangan menulis kode training dulu."

**Prompt 1B `[A1 — Training Model]`**
> "Sesuai `column_mapping.md` dan `rancangan.md` §5.4–5.5, buat `ml/requirements.txt` (pin versi `scikit-learn`, `numpy`, `joblib`, `pandas`) dan `ml/train_model.py`: (1) `cluster_scaler.joblib` + `kmeans_persona.joblib` pada 7 fitur numerik dengan mapping persona berbasis centroid z-score ke `persona_map.json` (+ assert 4 persona ↔ 4 cluster); (2) `rf_preprocessor.joblib` + `rf_wellbeing.joblib` (`min_samples_leaf=5`) pada 8 fitur dengan evaluasi (R², MAE, 5-fold CV, baseline LinearRegression, permutation importance, `feature_ranges`) ke `metrics.json`; (3) sanity check monotonisitas dan 3 preset. Ekspor 6 artefak ke `apps/api/app/models/`. Buat `ml/notebook.ipynb` (EDA, korelasi, elbow/silhouette, feature importance). Jangan menyetel ambang risiko diam-diam."

**Prompt 1C `[A2 — Layout & Komponen UI]`**
> "Baca `DESIGN.md` §2–4. Bangun `components/layout` (Navbar adaptif transparan→frosted, Footer berisi disclaimer + kredit foto + catatan kompetisi, `ThemeToggle`) dan `components/ui` (`Button`, `Card`, `RiskBadge` ikon+teks sesuai §2.2, `DisclaimerBanner`, `ProfessionalHelpCard`, `ScoreGauge` SVG buatan sendiri dengan `aria-label`, `Skeleton`, `Toast`). Buat `data/demoPresets.ts` (§4.6), `data/sources.ts` (kerangka, jangan isi angka tanpa sumber), `data/photoCredits.ts`. Semua warna dari CSS variables. Verifikasi kontras dan `npm run build`."

**Prompt 1D `[A2 — Landing Page & Hero Sinematik]`**
> "Baca `DESIGN.md` §1 dan §5. Bangun `/`: hero full-bleed `sticky top-0 h-[100svh]` dengan crossfade 3–4 foto (WebP ≤ 250 KB, `priority` pada foto pertama), scrim tipis, tombol Jeda/Putar, parallax multi-plane yang hanya memakai `transform` (nonaktif di mobile & saat reduced-motion), lembaran bawah `relative z-10` berisi **Audit Ilmiah**, **Arketipe** (4 persona), Cara Kerja, CTA 'Coba Demo' (set mode Guest → `/assessment?demo=1`), serta warm-up `GET /health` non-blocking. Teks hero: 'Menyelami *kebiasaan layar,* menemukan *kejernihan hidup.*' dengan aksen Playfair Italic. Verifikasi di 360px & 1280px."

**Prompt 1E `[A3 — PostgreSQL & Data Layer]`**
> "Baca `rancangan.md` §6–7 dan `AGENTS.md` §5.2. Buat `docker/postgres/init.sql` persis §6 (idempoten). Di `apps/web/src/server`: `db.ts` (pg Pool dari `DATABASE_URL`), `session.ts` (JWT HS256 `jose`, cookie `dn_session` httpOnly/sameSite lax/secure di prod), `ratelimit.ts` (in-memory), dan repository `users`, `assessments`, `plans`, `logs` — **semua query terparameter dan menerima `userId` dari sesi**. Tulis tes yang membuktikan user A tidak bisa membaca/mengubah data user B. Verifikasi dengan `docker compose up db`."

**Prompt 1F `[A3 — Auth, Storage & API Client]`**
> "Bangun Route Handlers `/api/auth/{register,login,logout,me}` (zod, bcryptjs cost 12, pesan error generik saat login gagal, cek `Origin` & `Content-Type`, rate limit login). Bangun `/auth` (tab Masuk/Daftar + 'Lanjut sebagai Tamu', `?next=` hanya path internal). Bangun `lib/storage.ts` (`StorageAdapter` §7.4 dengan `guestStorage` berkunci `detoxnet:v1:*` dan `remoteStorage` yang memanggil `/api/data/*`), `useSession()`, dan `lib/api.ts` (FastAPI, `NEXT_PUBLIC_USE_MOCK_API`, `AbortController`). Verifikasi alur daftar→masuk→keluar dan mode Guest."

### Step 2 — MVP Inti (29 Nov–3 Des)

**Prompt 2A `[A1 — FastAPI & Gemini]`**
> "Berdasarkan `rancangan.md` §5 dan §7.2, bangun `apps/api` dengan versi paket identik `ml/requirements.txt`, `.python-version`, `Dockerfile` (§8.3): `ml_service.py` (load 6 artefak via lifespan; skor, risk level + override, radar §5.5, triggers §5.6), `llm_service.py` (Gemini structured JSON, model dari env, validasi Pydantic 7 hari, timeout 15 dtk, retry 1x, cache), `fallback_plans.py` (4 rencana), `rate_limit.py` (`X-Forwarded-For`), format error standar, CORS dari env. Endpoint: `/health`, `/api/v1/analyze`, `/simulate`, `/generate-plan`. Tulis `pytest` (schema, ml_service, monotonisitas, 3 preset, fallback) dan verifikasi dengan `curl`."

**Prompt 2B `[A2 — Multi-Step Assessment]`**
> "Bangun `/assessment` (4 langkah §3 F3) memakai `lib/types.ts`, `INPUT_RANGES`, `lib/storage.ts`, `lib/api.ts`. Stepper berlabel teks, 3 preset 'Isi Data Demo' di atas form (sorot saat `?demo=1`), validasi `social ≤ daily` di client, simpan jawaban antar langkah, prefill dari assessment terakhir saat 'Ulangi Penilaian', state loading/error/retry tanpa kehilangan isian. Sukses → `storage.saveAssessment()` → redirect `/dashboard`. Penuhi acceptance criteria F3."

**Prompt 2C `[A3 — Dashboard]`**
> "Bangun `/dashboard` (acceptance F5): Kartu Persona, `ScoreGauge` (dari A2), Radar Chart & Line Chart Recharts (warna dari CSS variables, alternatif `sr-only`), Top Triggers, `RiskBadge`, `DisclaimerBanner`, `ProfessionalHelpCard` bila `show_professional_help`, tombol 'Ulangi Penilaian'. Tangani skeleton/empty/error. Data via `useSession()` + `storage`."

**Prompt 2D `[A3 — AI Detox Coach & Check-in]`**
> "Bangun `/coach` (acceptance F6–F7): ambil plan untuk assessment terbaru; bila belum ada panggil `api.generatePlan()` **sekali**, simpan via `storage.savePlan()`; tampilkan lencana sumber, checklist 7 hari persisten, form check-in dengan tanggal lokal (`lib/date.ts`), kalkulasi streak (`lib/streak.ts`) dengan pesan suportif tanpa *shaming*. Fallback harus tampil mulus."

### Step 3 — Staging VPS & Privasi (4–7 Des)

**Prompt 3A `[A1 — Compose Penuh, Caddy & Deploy Staging]`**
> "Baca `rancangan.md` §8. Lengkapi `apps/web/Dockerfile` (multi-stage, standalone, non-root), `docker-compose.yml` penuh (db, api, web, caddy), `Caddyfile` (`/ai/*` → api, `/*` → web), dan `scripts/backup_db.sh` + `scripts/deploy.sh`. Uji lokal `docker compose up --build` dengan `SITE_ADDRESS=:80`. Deploy ke VPS sesuai checklist §8.4, verifikasi TLS, `/ai/health`, header `X-Forwarded-For`, dan restart otomatis (`docker compose restart`, reboot VPS). Tulis panduan env di README."

**Prompt 3B `[A2 — Settings & Audit Responsif]`**
> "Bangun `/settings`: toggle Mode Malam, info Guest (banner data lokal) atau akun, tombol 'Hapus semua data saya' + dialog konfirmasi (`storage.deleteAllData()`), 'Hapus akun' untuk User. Audit responsif 360/1280 untuk Landing & Assessment dan rapikan loading/empty/error state."

**Prompt 3C `[A3 — Isolasi, Hapus Data & Integrasi Staging]`**
> "Implement `DELETE /api/data/me/data` dan `/api/data/me`; lengkapi tes isolasi lintas user untuk semua endpoint data; uji `daily_logs` upsert pada pergantian hari lokal. Uji seluruh alur di URL staging (Guest & User) dan laporkan bug lintas folder sebagai handoff."

### Step 4 — Nilai Plus (8–12 Des)

**Prompt 4A `[A1 — Model Card]`**
> "Tulis `docs/model_card.md` dari hasil nyata `metrics.json`, `persona_map.json`, `column_mapping.md`: sumber dataset jujur, strategi label & mitigasi leakage, tabel centroid skala asli, metrik (R², MAE, CV, baseline, silhouette, importance), rumus radar/risk, rentang data latih, batasan. Uji edge-case (input batas rentang) dan skenario Gemini mati."

**Prompt 4B `[A2 — Focus Timer & Export Kartu]`**
> "Bangun `/focus` (F10: timestamp-based timer 25/5, pengingat 20-20-20, brown noise Web Audio default mati dengan slider volume) dan komponen `ExportPersonaCard` (F11: cetak via `window.print()` + stylesheet cetak; PNG opsional via `html-to-image`) untuk dipasang di `/dashboard` (koordinasikan titik pemasangan ke A3)."

**Prompt 4C `[A3 — What-If Simulator]`**
> "Tambahkan What-If Simulator di `/dashboard` (acceptance F9): 5 slider dari `INPUT_RANGES`, auto-clamping `social ≤ daily`, debounce 250 ms + `AbortController`, tampilkan skor baru, `delta_score`, perubahan risiko/persona (`aria-live`), tombol Reset, pertahankan hasil valid terakhir saat error."

### Step 5–6 — Uji, Dokumentasi & Final

**Prompt 5 `[A3 + Tim — Rekap User Testing]`**
> "Susun `docs/user_testing.md` dari 8–10 responden: skor SUS rata-rata (rumus standar), 2–3 kutipan asli (anonim), daftar perbaikan nyata yang diterapkan."

**Prompt 6 `[Bersama — Audit Akhir & README Juri]`**
> "Audit repo: (1) `npm run build`, `npm run lint`, `pytest` hijau; (2) responsif 360px, kontras aman, reduced-motion; (3) Gemini gagal → fallback HTTP 200; (4) tidak ada rahasia di repo/git history; (5) `docker compose up` dari nol berjalan. Tulis `README.md` untuk juri: masalah, arsitektur (diagram Mermaid §2.1), instalasi lokal & produksi, metodologi ML jujur (rujuk `model_card.md`), hasil SUS, disclaimer etika, atribusi dataset & foto, serta jalur demo < 30 detik."

---

## 12. Skrip Demo Juri & Video

**Jalur uji cepat juri (< 30 detik):** Buka tautan → **Coba Demo** → klik preset **Mahasiswa Begadang** → Kirim → lihat Dashboard → geser slider "tidur +1 jam" → buka **Coach**.

**Alur Video Demo (target 3–5 menit):**
1. **Masalah (20 dtk):** screen time tinggi tanpa arah → Hero.
2. **Assessment + AI (45 dtk):** preset demo, hasil persona & skor.
3. **Dashboard & Simulator (60 dtk):** radar, triggers, slider real-time, perubahan risiko.
4. **AI Detox Coach (45 dtk):** rencana 7 hari, check-in, streak.
5. **Etika & Privasi (20 dtk):** disclaimer, kartu bantuan profesional, mode Guest, hapus data.
6. **Bukti (30 dtk):** skor SUS & kutipan penguji, metrik model jujur.
7. **Dampak SDG 3 & penutup (20 dtk).**

---

## 13. Risk Register

| Risiko | Dampak | Mitigasi | Pemilik |
| :--- | :--- | :--- | :--- |
| Dataset sintetis / kolom tidak cocok | Klaim ilmiah lemah | Audit hari 1–2; hibrida/Strategi B transparan; model card jujur | A1 |
| R² palsu karena *leakage* | Juri menyerang metodologi | Label dari kolom outcome terpisah; cek korelasi | A1 |
| Kuota/limit Gemini saat demo | Rencana gagal | Cache preset + fallback 4 persona (HTTP 200) | A1 |
| VPS mati / RAM habis saat build | Situs tidak bisa diakses | ≥ 2 GB RAM/swap, `restart: unless-stopped`, backup, uji reboot | A1 |
| TLS/DNS belum siap hari submit | Tautan tidak aman/tidak terbuka | DNS & domain sejak Step 1; uji dari jaringan lain | A1 |
| Kebocoran rahasia di git | Kunci disalahgunakan | `.gitignore`, `.env.example`, audit history, rotasi kunci bila bocor | Semua |
| Data pengguna bocor lintas akun | Pelanggaran privasi | Filter `user_id` di repository + tes isolasi | A3 |
| Hero berat/tidak aksesibel | LCP lambat, gagal kontras | Foto ≤ 250 KB, scrim, tombol jeda, reduced-motion | A2 |
| Beban A3 menumpuk | Fitur telat | Rebalancing (infra→A1, settings→A2); feature freeze 12 Des | Tim |
| *Merge conflict* | Waktu terbuang | Kepemilikan folder, `git pull` rutin, PR kecil | Semua |
| Anggota tidak bisa menjelaskan model | Gagal di Q&A | Latihan Q&A 30 menit; model card ringkas | Semua |

---

## 14. Checklist Kelengkapan Pengumpulan

**Pengumpulan (Rulebook)**
- [ ] **Tautan Web** publik (HTTPS valid di VPS), diuji dari jaringan/perangkat lain, termasuk setelah restart VPS.
- [ ] **GitHub Monorepo** publik & rapi: `apps/web`, `apps/api`, `ml`, `docker`, `docs`, `README.md`, `DESIGN.md`, `.env.example` (tanpa `.env`/kunci; artefak `.joblib` terunggah; riwayat commit bersih).
- [ ] **Video Demo (Google Drive)** akses *viewer* aktif; alur sesuai §12.
- [ ] **Pemahaman Tim:** ketiga anggota mampu menjelaskan K-Means (7 fitur, centroid z-score, pemilihan k), Random Forest (label, leakage, metrik, batasan), aturan radar/risk, auth & isolasi data, serta alur data end-to-end.

**Kualitas & Etika**
- [ ] Disclaimer "bukan diagnosis" di hasil, dashboard, footer.
- [ ] `ProfessionalHelpCard` muncul untuk Severe / stres ≥ 9.
- [ ] Mode Guest tidak mengirim data ke server dan menampilkan info penyimpanan lokal.
- [ ] Isolasi data lintas user teruji; `init.sql` lolos dijalankan ulang (idempoten).
- [ ] Statistik UI bersumber & terverifikasi; metrik model dari `metrics.json` asli.
- [ ] Status risiko selalu ikon + teks; kontras lolos di mode terang & gelap.
- [ ] Hero punya tombol jeda & mematuhi reduced-motion; atribusi foto & dataset tercantum.

**Keamanan & Infra**
- [ ] `AUTH_SECRET`, `GEMINI_API_KEY`, password DB hanya di `.env` server; port `db`/`api` tidak terbuka publik.
- [ ] SQL seluruhnya terparameter; rate limit auth & API aktif; cookie sesi `httpOnly` + `secure`.
- [ ] Backup DB terbaru tersimpan di luar VPS; `docker compose up -d --build` dari nol terbukti berhasil.
