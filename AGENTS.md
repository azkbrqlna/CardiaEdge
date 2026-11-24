# AGENTS.md — Instruksi Pengembangan DetoxNet (Techcomfest 2027)

Dokumen ini adalah panduan wajib bagi AI Coding Agent dalam membangun proyek **DetoxNet** oleh **tim beranggotakan 3 orang**. Patuhi seluruh arsitektur, aturan teknis, pembagian kepemilikan folder, dan batasan lomba di bawah ini sebelum menulis atau mengubah kode. Jika ada konflik antara dokumen ini dan `rancangan.md`, **`rancangan.md` menang untuk kontrak data/API**, sedangkan dokumen ini menang untuk gaya kode, UI, dan proses kerja tim.

---

## 1. Konteks Proyek & Aturan Lomba
- **Nama Proyek:** DetoxNet — *AI-Powered Digital Wellbeing & Detox Companion*
- **Kompetisi:** Web Application Competition Techcomfest 2027 (Sub-Tema 3: *Smart Lifestyle & Digital Wellbeing* — SDG 3).
- **Bahasa Antarmuka:** Bahasa Indonesia (seluruh teks UI, pesan error, dan output Gemini). Nama kode, variabel, dan komentar teknis boleh Bahasa Inggris.
- **Aturan Kritis Rulebook:**
  1. **Monorepo Wajib:** Seluruh kode *frontend*, *backend*, *machine learning*, dan skema database berada dalam **satu repository GitHub**.
  2. **Tanpa Template Jadi:** Dilarang menyalin *template* web utuh. Semua komponen UI dibangun kustom dengan **Tailwind CSS** (boleh primitif ringan: `lucide-react`, `recharts`).
  3. **Kode Mudah Dijelaskan:** Seluruh 3 anggota tim wajib bisa menjelaskan kode dan model AI saat final. Tulis kode modular dan bersih, beri komentar singkat pada logika AI/algoritma utama, hindari *over-engineering*.
  4. **Keamanan Data:** Jangan pernah mengekspos `GEMINI_API_KEY` atau secret key di *client*. `NEXT_PUBLIC_*` hanya untuk URL API publik. Jangan commit `.env`; sediakan `.env.example`.
  5. **Infrastruktur & Penyimpanan:** Menggunakan **PostgreSQL mandiri (Docker)**, **BUKAN Supabase**. Deployment menggunakan **Docker & Docker Compose di VPS**, bukan serverless/PaaS proprietary.

### Prinsip Etika (wajib tercermin di UI)
- DetoxNet adalah **alat refleksi diri, bukan alat diagnosis medis**. Tampilkan disclaimer singkat di halaman hasil, dashboard, dan footer.
- Jika `risk_level = Severe` atau `show_professional_help = true`, tampilkan kartu ajakan mencari bantuan profesional (psikolog/konselor kampus/layanan kesehatan jiwa setempat). Jangan menggunakan bahasa menakut-nakuti atau melabeli pengguna ("kecanduan parah"). Gunakan bahasa suportif ("pola yang perlu perhatian").
- Mode Guest: data **tidak dikirim/disimpan ke server**, hanya di `localStorage`. Backend `/analyze` dan `/simulate` bersifat *stateless* dan tidak melakukan *logging* isi input. Tampilkan banner info singkat pada mode Guest bahwa data tersimpan lokal di browser ini dan tidak otomatis berpindah saat login/mendaftar akun.

---

## 2. Pembagian Peran Tim (3 Orang) & Kepemilikan Folder

Agar ketiga anggota (dan AI Coding Agent masing-masing) bisa bekerja **secara paralel tanpa *merge conflict***, patuhi batas kepemilikan folder berikut:

| Peran | Fokus Utama | Kepemilikan Folder & File | Prefix Branch Git |
| :--- | :--- | :--- | :--- |
| **Anggota 1 — AI/ML & Backend Lead** | Dataset, training model, FastAPI, Gemini + fallback, deploy API, `model_card.md` | `ml/**`, `apps/api/**`, `docs/model_card.md` | `feat/ai-*` atau `feat/api-*` |
| **Anggota 2 — Frontend UI/UX & Experience** | Design system, Layout, Landing, Multi-step Assessment, Focus Timer, Export Kartu, Video Demo | `apps/web/src/app/page.tsx`, `apps/web/src/app/assessment/**`, `apps/web/src/app/focus/**`, `apps/web/src/components/layout/**`, `apps/web/src/components/ui/**`, `apps/web/src/data/**`, `apps/web/src/app/globals.css`, `tailwind.config.*` | `feat/ui-*` |
| **Anggota 3 — Database, Auth & Core Integration** | PostgreSQL schema, Auth, Guest/DB Storage, API Client, Dashboard, What-If Simulator, Coach, Settings, User Testing, Deploy VPS Docker | `docker/**`, `apps/web/src/lib/**`, `apps/web/src/app/auth/**`, `apps/web/src/app/dashboard/**`, `apps/web/src/app/coach/**`, `apps/web/src/app/settings/**`, `apps/web/src/components/charts/**`, `docs/user_testing.md` | `feat/data-*` atau `feat/app-*` |

### Aturan Kolaborasi Git & Anti-Konflik (Wajib Dipatuhi Agent)
1. **Jangan mengedit folder milik anggota lain** tanpa instruksi eksplisit dari developer. Jika butuh perubahan lintas folder (mis. komponen UI baru atau perubahan kontrak API), catat kebutuhan tersebut agar dikoordinasikan terlebih dahulu.
2. **File Bersama (`rancangan.md`, `AGENTS.md`, `apps/web/src/lib/types.ts`, `package.json`, `README.md`):** hanya diubah saat *Sync Point* atau setelah kesepakatan tim. Selalu `git pull origin main` sebelum memulai sesi coding baru.
3. **Alur Branch Sederhana:**
   - `main` harus selalu dalam kondisi **bisa di-build (`npm run build` & `pytest` hijau)**.
   - Setiap fitur dikerjakan di *branch* terpisah sesuai prefix peran, lalu digabung lewat *Pull Request* ke `main` setelah lolos verifikasi lokal.
4. **Mode Mock untuk Kerja Paralel:** Anggota 2 dan 3 **tidak perlu menunggu** backend Anggota 1 selesai. Gunakan kontrak di `apps/web/src/lib/types.ts` dan mode mock (`NEXT_PUBLIC_USE_MOCK_API=true` di `apps/web/src/lib/api.ts`) selama Minggu 1, lalu ubah ke `false` saat integrasi di Step 2.

---

## 3. Tech Stack & Struktur Monorepo
Gunakan struktur folder berikut secara konsisten:

```text
detoxnet/
├── AGENTS.md                 # File aturan ini
├── rancangan.md              # Blueprint, PRD, kontrak API, skema DB & step-by-step tim
├── README.md                 # Instalasi, arsitektur, metodologi ML & disclaimer untuk juri
├── .env.example              # Daftar variabel lingkungan (tanpa nilai rahasia)
├── .gitignore                # Abaikan .env & ml/dataset/*.csv, JANGAN abaikan apps/api/app/models/*.joblib
├── docker/                   # [Anggota 3] Konfigurasi Docker & database
│   └── postgres/init.sql     # Skema PostgreSQL (users, profiles, assessments, detox_plans, daily_logs)
├── docker-compose.yml        # Orchestration multi-container (web, api, db) untuk local dev & VPS deploy
├── docs/
│   ├── model_card.md         # [Anggota 1] Penjelasan asal data/label, centroid, metrik, batasan model
│   └── user_testing.md       # [Anggota 3 + Tim] Hasil uji pengguna (SUS, kutipan, perbaikan)
├── apps/
│   ├── web/                  # Frontend: Next.js (App Router) + TypeScript + Tailwind CSS
│   │   ├── src/
│   │   │   ├── app/          # Landing/Assessment/Focus [A2] | Auth/Dashboard/Coach/Settings [A3]
│   │   │   ├── components/   # layout & ui [A2] | charts [A3]
│   │   │   ├── lib/          # [A3] types.ts, mockApi.ts, api.ts, storage.ts, date.ts
│   │   │   └── data/         # [A2] Preset data demo + konten statistik bersumber
│   │   └── package.json
│   └── api/                  # [Anggota 1] Backend & AI Inference: Python FastAPI
│       ├── app/
│       │   ├── main.py       # Entrypoint FastAPI + CORS + lifespan + global error handler
│       │   ├── schemas.py    # Pydantic v2 models (validasi ketat, enum platform, social <= daily)
│       │   ├── core/
│       │   │   ├── config.py       # Baca env (GEMINI_MODEL, CORS_ORIGINS, dll.)
│       │   │   └── rate_limit.py   # Rate limiter per IP (dukung X-Forwarded-For)
│       │   ├── services/
│       │   │   ├── ml_service.py       # Load .joblib, prediksi, radar, triggers, risk
│       │   │   ├── llm_service.py      # Gemini (Structured JSON) + validasi Pydantic + cache
│       │   │   └── fallback_plans.py   # Rencana statis per persona (fallback cerdas)
│       │   └── models/       # Artefak model (.joblib) + persona_map.json + metrics.json
│       ├── tests/            # Test ringan (pytest) untuk ml_service, monotonisitas, & schema
│       ├── Dockerfile        # Konfigurasi container untuk Render / Hugging Face Spaces
│       ├── .python-version   # Versi Python terkunci (mis. 3.11)
│       └── requirements.txt  # Versi paket ML (scikit-learn, numpy, joblib) wajib di-pin
└── ml/                       # [Anggota 1] Eksperimen & Training Model
    ├── dataset/              # Sample dataset (file CSV besar di-gitignore)
    ├── requirements.txt      # Versi scikit-learn, numpy, pandas, joblib identik dengan apps/api
    ├── column_mapping.md     # Pemetaan kolom dataset -> 8 fitur form & audit keaslian data
    ├── train_model.py        # Training K-Means (7 numerik) + RF (8 fitur) -> export artefak
    └── notebook.ipynb        # EDA, korelasi, elbow/silhouette, evaluasi, feature importance
```

---

## 4. Standar Coding & Arsitektur

### Frontend (`apps/web`)
- **Next.js App Router** dengan **TypeScript** (`strict: true`).
- **Tailwind CSS** untuk seluruh *styling*, 100% responsif (mobile-first, uji di lebar 360px dan 1280px).
- **Recharts** untuk *Radar Chart* & *Line/Area Chart*; **Lucide React** untuk ikon.
- Pisahkan *Server Components* dan *Client Components* (`"use client"` hanya pada komponen interaktif).
- Wajib ada *loading state* (skeleton/spinner), *empty state*, dan *error state* ramah pengguna.
- **Cold start backend:** API di hosting gratis bisa "tidur". Saat Landing Page dimuat, kirim ping `GET /health` di latar belakang (*warm-up*), dan tampilkan pesan "Menyiapkan mesin AI..." bila respons $> 3$ detik.
- **What-If Simulator:**
  - **Debounce** pemanggilan `/simulate` (sekitar 250 ms) agar slider tidak membanjiri API.
  - Terapkan **auto-clamping** pada slider: jika pengguna menurunkan `daily_screen_time_hours` di bawah `social_media_hours`, otomatis turunkan `social_media_hours` mengikuti nilainya (dan jika `social_media_hours` dinaikkan melebihi `daily_screen_time_hours`, naikkan `daily_screen_time_hours` atau batasi nilai maksimumnya) agar tidak pernah memicu error validasi `422`.
- **Zona Waktu Check-in & Streak:** Saat menyimpan *daily check-in* ke database (PostgreSQL) atau `localStorage`, **selalu kirim tanggal lokal perangkat** dalam format `YYYY-MM-DD` (berbasis `Intl.DateTimeFormat` lokal, bukan `toISOString().slice(0, 10)` yang memakai UTC) agar check-in pukul 00.00--06.59 WIB tidak tercatat di hari kemarin.
- **Pengaturan & Privasi (`/settings`):** Sediakan halaman `/settings` yang memuat toggle Mode Malam (Dark Mode), informasi Mode Guest, serta tombol **"Hapus semua data saya"** dengan dialog konfirmasi.
- **Aksesibilitas:** semua kontrol punya label, fokus terlihat, kontras teks $\ge 4.5:1$, status risiko selalu disertai **ikon + teks** (bukan hanya warna), hormati `prefers-reduced-motion`.
- Jangan simpan token/kunci rahasia di `localStorage`; Guest hanya menyimpan hasil analisis & progres.

### Backend (`apps/api`)
- **FastAPI** + **Pydantic v2**. Semua request divalidasi ketat (rentang nilai, enum `primary_platform`, dan `social_media_hours <= daily_screen_time_hours`).
- Artefak `.joblib` dan `.json` **di-load sekali saat startup** (`lifespan`), disimpan di `app.state`.
- **CORS** hanya untuk origin dari env `CORS_ORIGINS` (default `http://localhost:3000`; production: URL Vercel). Jangan gunakan `*`.
- **Format error standar** (lihat `rancangan.md` Bagian 5): `{"error": {"code": "...", "message": "..."}}`. Pasang *exception handler* global agar stack trace tidak bocor.
- **Rate limiting & Reverse Proxy:**
  - `/generate-plan` maks 10 request/menit/IP; `/analyze` & `/simulate` maks 60 request/menit/IP.
  - Wajib ekstrak IP klien dari header `X-Forwarded-For` (ambil IP pertama bila berupa daftar dipisah koma) dengan fallback ke `request.client.host`, agar seluruh pengguna di balik proxy Render / Hugging Face Spaces tidak berbagi kuota IP yang sama.
  - Jalankan produksi dengan `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1` agar *in-memory cache* dan *rate limiter* tetap konsisten dalam satu proses.
  - Cache hasil `/generate-plan` untuk input identik (mis. 3 preset demo) agar demo juri tidak menghabiskan kuota Gemini.
- **Gemini API:**
  - Nama model dibaca dari env `GEMINI_MODEL` (default `gemini-2.5-flash`), jangan di-*hardcode*.
  - Wajib *Structured Output* (JSON schema) + validasi ulang dengan Pydantic (tepat 7 hari, `day` 1--7 unik).
  - *Timeout* 15 detik, 1x retry. Jika gagal/rate limit/JSON tidak valid, kembalikan **fallback plan statis per persona** dengan `source: "fallback"` dan status HTTP `200`.
  - Prompt wajib meminta **Bahasa Indonesia**, nada suportif, **tanpa diagnosis/klaim medis**, dan aktivitas pengganti yang realistis untuk pelajar/mahasiswa.
- **Logika ML harus deterministik dan dapat dijelaskan** (radar, risk level, top triggers = aturan eksplisit, bukan "kotak hitam"). Rumus ada di `rancangan.md` Bagian 3.

### Machine Learning (`ml/`)
- Seed tetap (`random_state=42`) di semua langkah.
- **Kunci versi dependensi:** Versi `scikit-learn`, `numpy`, dan `joblib` di `ml/requirements.txt` dan `apps/api/requirements.txt` **harus identik** agar file `.joblib` tidak gagal di-load di server produksi.
- **Pemisahan input K-Means vs Random Forest:**
  - `KMeans` hanya dilatih pada **7 fitur numerik perilaku** yang distandarisasi (`cluster_scaler.joblib`), tanpa `primary_platform`, agar cluster mencerminkan pola kebiasaan, bukan merek aplikasi.
  - `RandomForestRegressor` dilatih pada seluruh **8 fitur** (`rf_preprocessor.joblib`: `StandardScaler` + `OneHotEncoder(handle_unknown="ignore")`) dengan `min_samples_leaf=5` agar prediksi simulator halus.
- **Mapping cluster ke persona dilakukan berdasarkan centroid terstandarisasi (z-score)**, bukan indeks cluster maupun penjumlahan skala mentah. Simpan hasil pemetaan beserta ringkasan centroid skala asli di `apps/api/app/models/persona_map.json`. Jangan pernah hardcode "cluster 1 = Doomscroller".
- `train_model.py` wajib mengekspor 6 artefak ke `apps/api/app/models/`:
  1. `cluster_scaler.joblib`
  2. `kmeans_persona.joblib`
  3. `rf_preprocessor.joblib`
  4. `rf_wellbeing.joblib`
  5. `persona_map.json`
  6. `metrics.json` ($R^2$, MAE, 5-fold CV, baseline Linear Regression, silhouette, permutation importance).
- Jalankan **sanity check** otomatis di akhir `train_model.py`: (a) uji monotonisitas perbaikan kebiasaan (`delta_score > 0`), (b) uji 3 preset demo menghasilkan level risiko sesuai ekspektasi.
- Dokumentasikan secara jujur sumber dataset (asli vs hibrida/sintetis) dan asal label `wellbeing_score` di `docs/model_card.md` (lihat `rancangan.md` Bagian 3).

### Database & Deployment (`PostgreSQL, Docker, & VPS`)
- Database menggunakan **PostgreSQL 16 mandiri** yang dijalankan via Docker (`docker/postgres/init.sql`), **bukan Supabase**.
- Skema mencakup tabel `users`, `profiles`, `assessments`, `detox_plans`, dan `daily_logs` dengan relasi foreign key, validasi constraint ketat, dan trigger pembuatan profil otomatis.
- Deployment menggunakan **VPS (Virtual Private Server)** dengan arsitektur multi-container Docker Compose (`web`, `api`, `db`) sehingga seluruh sistem mandiri, terisolasi, portabel, dan tidak bergantung pada vendor cloud pihak ketiga.

### Testing Minimum
- `pytest`: validasi schema (nilai di luar rentang & `social_media_hours > daily_screen_time_hours` ditolak), `ml_service` (output dalam rentang 0--100, risk level & override sesuai ambang, uji monotonisitas `/simulate`, uji 3 preset demo), dan fallback plan untuk 4 persona.
- Frontend: `npm run build` dan `npm run lint` harus bersih sebelum modul dianggap selesai dan di-merge ke `main`.

---

## 5. Panduan UI/UX (Target: Best Visual Aesthetics)

- **Arah Visual:** *"Deep Calm & Clarity"* — ketenangan digital wellbeing + metafora **"menyelam ke dalam kebiasaan digitalmu"** (selaras tema *Champions of the Deep*). Wujudkan lewat ilustrasi gelombang/lapisan kedalaman halus, istilah seperti "Permukaan $\rightarrow$ Kedalaman" pada progres, dan gradien teal ke sky yang tenang. Hindari neon/ungu-pink yang terkesan *gaming*.
- **Palet Warna (design tokens, definisikan di `tailwind.config` / CSS variables):**

| Token | Hex | Penggunaan |
|---|---|---|
| `bg` | `#F8FAFC` | Latar utama (mode terang) |
| `surface` | `#FFFFFF` + border `#E2E8F0` | Kartu |
| `mist` | `#ECFEFF` / `#CCFBF1` | Latar lembut sekunder |
| `ink` | `#0F172A` | Teks utama / latar mode gelap |
| `ocean` | `#0B3B4C` | Header, teks tegas, hero gelap |
| `primary` | `#0D9488` | Brand, tombol sekunder, grafik (teal) |
| `primary-strong` | `#0F766E` | **Teks teal berukuran kecil** (kontras aman) |
| `secondary` | `#0284C7` | Aksen digital, tautan, grafik kedua |
| `accent` | `#FB7185` (coral) atau `#F4A261` (sand) | **CTA utama & angka penting** (pilih satu, konsisten) |
| Risk Low | `#10B981` | + ikon centang + teks "Rendah" |
| Risk Moderate | `#EAB308` | + ikon info + teks "Sedang" |
| Risk High | `#F97316` | + ikon peringatan + teks "Tinggi" |
| Risk Severe | `#DC2626` | + ikon perhatian + teks "Perlu Perhatian" |

- **Aturan 60-30-10:** 60% netral (`bg`/`surface`), 30% teal/navy, 10% aksen hangat.
- **Dark Mode:** latar `#0F172A`, teks `#E2E8F0`, kartu `#1E293B`. Prioritaskan konsep "Mode Malam" (relevan dengan masalah *late-night scrolling*). Dark mode mengikuti `prefers-color-scheme` dengan toggle manual.
- **Tipografi:** `Plus Jakarta Sans` untuk *heading*, `Inter` untuk *body* (muat via `next/font`).
- **Prinsip UX:**
  - Jangan membanjiri layar dengan teks panjang; gunakan *card* dengan padding lega dan whitespace cukup.
  - Satu CTA utama per layar.
  - Micro-interactions halus (transisi gauge, hover kartu), tidak mengganggu.
  - Tidak ada *dark pattern*: aplikasi detoks tidak boleh memakai notifikasi agresif, hitungan mundur menekan, atau *streak shaming*. Saat streak putus, tampilkan pesan menyemangati.
  - Halaman Landing memuat bagian **"Mengapa ini penting"** dengan 2--3 statistik bersumber (nama sumber + tahun + tautan). Jangan memakai angka tanpa sumber.

---

## 6. Protokol Step-by-Step Vibe Coding untuk Agent

Setiap kali menerima tugas dari salah satu anggota tim, ikuti urutan 6 langkah ini:

1. **Identifikasi Peran & Step:** Pastikan peran developer yang sedang bekerja (**Anggota 1**, **Anggota 2**, atau **Anggota 3**) serta tahap di `rancangan.md` Bagian 7--8 agar file yang disentuh sesuai kepemilikan folder (Bagian 2).
2. **Pahami Konteks Kontrak:** Baca `rancangan.md` (terutama Bagian 4 & 5) sebelum menulis kode agar nama kolom DB, tipe TypeScript (`apps/web/src/lib/types.ts`), dan kontrak API tetap sinkron. Jika perlu mengubah kontrak, **ubah `rancangan.md` dan informasikan ke 2 anggota lain terlebih dahulu**.
3. **Kerjakan Per Step (Incremental):** Jangan mengenerate seluruh aplikasi sekaligus. Selesaikan satu sub-modul sesuai tahap, pastikan tidak melanggar batas folder anggota lain, baru lanjut.
4. **Definition of Done sebelum Merge ke `main`:**
   - (a) `npm run build` & `npm run lint` (web) atau `pytest` (api) bersih tanpa error,
   - (b) tersedia loading/empty/error state untuk komponen UI,
   - (c) responsif di lebar 360px dan 1280px,
   - (d) bekerja penuh di mode Guest maupun Login,
   - (e) disclaimer/aksesibilitas terpenuhi bila relevan.
5. **Prioritaskan Demoability & Verifikasi Mandiri:** Tombol **"Isi Data Demo"** selalu berfungsi mulus agar juri menyelesaikan alur AI $< 30$ detik. Jalankan atau sertakan perintah verifikasi (`npm run build`, `pytest`, `uvicorn app.main:app --reload`, atau `curl` ke endpoint).
6. **Jangan Mengarang Data & Beri Catatan Handoff:** Jangan membuat statistik, kutipan, atau metrik model palsu. Akhiri setiap tugas dengan ringkasan: (a) file yang dibuat/diubah, (b) cara mengetesnya, dan (c) **catatan *handoff*** bila ada komponen/endpoint/env baru yang perlu diketahui anggota lain.