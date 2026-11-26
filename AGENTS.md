# AGENTS.md — Instruksi Pengembangan CardiaEdge (Techcomfest 2027)

Dokumen ini adalah panduan wajib bagi AI Coding Agent dalam membangun proyek **CardiaEdge** (*Contactless PulseCam rPPG & Autonomic Stress Scanner*) oleh **tim beranggotakan 3 orang**. Baca seluruhnya sebelum menulis atau mengubah kode.

### Hierarki Sumber Kebenaran (jika ada konflik)
| Topik | Dokumen yang menang |
| :--- | :--- |
| Visual: token warna, tipografi, komponen, gerak | `DESIGN.md` |
| Kontrak data: API, skema DB, tipe, alur rPPG, roadmap | `rancangan.md` |
| Gaya kode, proses kerja, kepemilikan folder, aturan keamanan | `AGENTS.md` (dokumen ini) |

Jika perlu mengubah kontrak/token, **ubah dokumen sumbernya terlebih dahulu**, beri tahu 2 anggota lain, baru ubah kode.

---

## 1. Konteks Proyek & Aturan Lomba
- **Proyek:** **CardiaEdge** — *Contactless Cardiovascular & Autonomic Stress Screening via Webcam rPPG* (modul pemindai: *PulseCam Engine*).
- **Kompetisi:** Web Application Competition Techcomfest 2027, Sub-Tema 3 *Smart Lifestyle & Digital Wellbeing* (SDG 3). Batas submit: **18 Des 2026 23.59 WIB** (target internal: 17 Des malam).
- **Bahasa Antarmuka:** Bahasa Indonesia (UI, pesan error, output Gemini). Nama kode/variabel/komentar teknis boleh Bahasa Inggris.
- **Aturan Kritis Rulebook:**
  1. **Monorepo Wajib:** frontend (termasuk rPPG browser engine), backend AI, ML, skema DB, dan konfigurasi deploy dalam **satu repository GitHub**.
  2. **Tanpa Template Jadi:** dilarang menyalin template web utuh. UI dibangun kustom dengan **Tailwind CSS** (primitif & library spesifik diizinkan: `lucide-react`, `@mediapipe/tasks-vision`, `@techstark/opencv-js`, `chart.js`).
  3. **Kode Mudah Dijelaskan:** ketiga anggota harus bisa menjelaskan alur sinyal rPPG (Face Mesh ROI → RGB → POS/CHROM → Bandpass → BPM & HRV), model AI, dan arsitektur data saat final. Kode modular, komentar singkat pada rumus DSP/AI, hindari *over-engineering*.
  4. **Keamanan Data:** jangan ekspos `GEMINI_API_KEY`, `AUTH_SECRET`, atau kredensial DB di client. `NEXT_PUBLIC_*` hanya untuk nilai publik. Jangan commit `.env`; sediakan `.env.example`.
  5. **Infrastruktur:** **PostgreSQL 16 mandiri (Docker)**, **BUKAN Supabase**. Deploy dengan **Docker Compose di VPS**, bukan serverless/PaaS proprietary.

### Prinsip Etika & Privasi Biometrik (wajib tercermin di UI & arsitektur)
- **Zero-Video-Upload (Privasi Mutlak):** Stream webcam dan citra wajah diproses **100% secara lokal di browser** (MediaPipe Face Mesh + rPPG DSP). **Dilarang keras** mengirim frame video, foto wajah, atau landmark mentah ke server/API/database. Hanya metrik numerik teragregasi (`heart_rate_bpm`, `rmssd_ms`, `sdnn_ms`, `pnn50_pct`, `lf_hf_ratio`, `signal_quality`) yang dikirim ke `/ai/*` dan disimpan bila pengguna login.
- **Non-Diagnosis Medis:** CardiaEdge adalah **alat skrining kebugaran & kesadaran stres otonom**, **bukan alat diagnosis medis** atau pengganti EKG klinis. Tampilkan disclaimer jelas di `/scan`, `/dashboard`, dan footer.
- Jika `risk_level = Severe` atau `show_professional_help = true` (mis. denyut istirahat sangat tinggi/rendah atau penanda ketidakteraturan ritme), tampilkan `ProfessionalHelpCard` dengan bahasa suportif dan tenang ("pola ritme & stres perlu perhatian"), **jangan** melabeli ("penyakit jantung" / "aritmia berbahaya"), jangan menakut-nakuti.
- **Mode Guest:** data hanya di `localStorage`, tidak dikirim ke database. Tampilkan banner bahwa data tersimpan lokal di browser ini dan tidak otomatis pindah saat membuat akun.
- Backend AI (`/analyze`, `/simulate`, `/generate-plan`) **stateless** dan **tidak mencatat isi metrik biometrik** ke log server.
- Tanpa *dark pattern*: tanpa notifikasi panik, tanpa hitungan mundur menekan, tanpa *streak shaming*.

---

## 2. Arsitektur Ringkas

```text
Browser (Edge AI: MediaPipe Face Mesh + OpenCV/rPPG DSP + Chart.js Live PPG)
   │  [Video TIDAK pernah keluar browser — hanya angka BPM/HRV/konteks]
   └──HTTPS──> Caddy (reverse proxy, TLS otomatis)
                 ├── /ai/*  ──> api  (FastAPI, STATELESS: ML HRV + Gemini, tanpa DB)
                 └── /*     ──> web  (Next.js: halaman UI + Route Handlers)
                                    └──> db (PostgreSQL 16, jaringan internal Docker)
```
- **Browser** mengekstrak gelombang BVP (*Blood Volume Pulse*) dari dahi & pipi selama 20 detik, menggambar grafik nadi real-time via `Chart.js`, lalu menghitung `BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, dan `SQI`.
- **`api` (FastAPI)** hanya melakukan inferensi ML (klastering profil otonom & prediksi Autonomic Stress Score) serta menyusun protokol pemulihan via Gemini. Tidak menyentuh database, tidak mengenal sesi login.
- **`web` (Next.js)** menyajikan UI **dan** menjadi lapisan data/auth lewat Route Handlers (`apps/web/src/app/api/**`) yang berbicara ke PostgreSQL.
- Browser memanggil FastAPI lewat path same-origin `/ai/...` (tanpa CORS di produksi). Saat dev lokal, memanggil `http://localhost:8000` (CORS dari env).
- Port `db` dan `api` **tidak dipublikasikan** ke internet; hanya Caddy (80/443).

---

## 3. Pembagian Peran Tim & Kepemilikan Folder

| Peran | Fokus | Kepemilikan | Prefix Branch |
| :--- | :--- | :--- | :--- |
| **A1 — AI/ML, Backend & Infra** | Dataset HRV, training ML, FastAPI, Gemini+fallback, `model_card`, **seluruh deploy (Docker, Caddy, VPS)** | `ml/**`, `apps/api/**`, `docs/model_card.md`, `docker-compose*.yml`, `Caddyfile`, `apps/web/Dockerfile`, `.dockerignore`, `scripts/**` | `feat/ai-*`, `feat/api-*`, `chore/infra-*` |
| **A2 — Frontend UI/UX & Edge rPPG** | Design system (`DESIGN.md`), **rPPG Edge Engine (MediaPipe + OpenCV/DSP)**, Landing, `/scan` + Live Chart.js Monitor, `/breathe`, `/settings`, komponen UI, Export Kartu, Video Demo | `DESIGN.md`, `apps/web/src/lib/rppg/**`, `apps/web/src/app/page.tsx`, `app/scan/**`, `app/breathe/**`, `app/settings/**`, `components/layout/**`, `components/ui/**`, `components/scanner/**`, `components/export/**`, `src/data/**`, `app/globals.css`, `tailwind.config.*`, `public/**` | `feat/ui-*`, `feat/rppg-*` |
| **A3 — Data, Auth & Core Integration** | Skema Postgres, auth, data layer, API client, `/dashboard`, What-If Recovery Simulator, `/recovery`, Uji Pengguna & Validasi Silang BPM | `docker/postgres/**`, `apps/web/src/server/**`, `apps/web/src/app/api/**`, `apps/web/src/lib/{types,constants,mockApi,api,storage,date,streak}.ts`, `app/auth/**`, `app/dashboard/**`, `app/recovery/**`, `components/charts/**`, `components/dashboard/**`, `components/recovery/**`, `docs/user_testing.md` | `feat/data-*`, `feat/app-*` |

> Jika tim sepakat mengubah kepemilikan, ubah tabel ini lebih dulu sebelum menyentuh kode.

### Aturan Kolaborasi Git & Anti-Konflik
1. **Jangan mengedit folder milik anggota lain** tanpa instruksi eksplisit. Butuh perubahan lintas folder? Catat sebagai permintaan (handoff) untuk dikoordinasikan.
2. **File bersama** (`rancangan.md`, `AGENTS.md`, `DESIGN.md` [A2 memiliki], `apps/web/src/lib/types.ts`, `package.json`, `README.md`, `.env.example`): hanya diubah saat *Sync Point* atau setelah kesepakatan tim. `git pull origin main` sebelum setiap sesi.
3. **Branch:** `main` harus selalu bisa di-build (`npm run build` & `pytest` hijau). Fitur dikerjakan di branch sesuai prefix lalu di-*merge* lewat Pull Request setelah lolos verifikasi lokal.
4. **Commit message:** `tipe(area): ringkasan` (mis. `feat(rppg): tambah filter bandpass CHROM pada worker`). Satu commit = satu perubahan logis.
5. **Mode Mock untuk kerja paralel:** A2 & A3 tidak menunggu backend A1. Gunakan `apps/web/src/lib/types.ts` + `mockApi.ts` dengan `NEXT_PUBLIC_USE_MOCK_API=true` di fase awal; ubah ke `false` pada Sync 2.

---

## 4. Struktur Monorepo

```text
cardiaedge/ (atau root repo saat ini)
├── AGENTS.md  rancangan.md  DESIGN.md  README.md
├── .env.example  .gitignore  .dockerignore
├── docker-compose.yml            # [A1] prod-like: db, api, web, caddy
├── docker-compose.dev.yml        # [A1] override dev: publish db ke 127.0.0.1:5432
├── Caddyfile                     # [A1] routing /ai/* -> api, /* -> web
├── scripts/                      # [A1] backup_db.sh, deploy.sh
├── docker/postgres/init.sql      # [A3] skema PostgreSQL (idempoten)
├── docs/ model_card.md [A1] | user_testing.md [A3]
├── ml/                           # [A1]
│   ├── dataset/  requirements.txt  column_mapping.md
│   └── train_model.py  notebook.ipynb
└── apps/
    ├── api/                      # [A1] FastAPI (stateless)
    │   ├── app/{main.py, schemas.py, core/{config,rate_limit}.py,
    │   │        services/{ml_service,llm_service,fallback_plans}.py, models/}
    │   ├── tests/  Dockerfile  .python-version  requirements.txt
    └── web/                      # Next.js App Router + TS + Tailwind
        ├── public/{hero/*.jpg, wasm/}
        └── src/
            ├── app/              # page.tsx, scan, breathe, settings [A2]
            │                     # auth, dashboard, recovery, api/** [A3]
            ├── components/       # landing, layout, ui, scanner, export [A2] | charts, dashboard, recovery [A3]
            ├── server/           # [A3] db.ts (pg Pool), session.ts, repositories/*, ratelimit.ts
            ├── lib/              # [A2] rppg/{faceMesh.ts, posSignal.ts, hrvMetrics.ts, demoSignals.ts}
            │                     # [A3] types.ts, constants.ts, mockApi.ts, api.ts, storage.ts, date.ts, streak.ts
            └── data/             # [A2] demoPresets.ts, sources.ts, photoCredits.ts
```

**Dependensi yang diizinkan (whitelist, jangan menambah tanpa kesepakatan):**
- Web: `next`, `react`, `typescript`, `tailwindcss`, `lucide-react`, `lenis` *(smooth scroll Landing `/`)*, `clsx`, `tailwind-merge`, `@mediapipe/tasks-vision`, `@techstark/opencv-js` *(atau pemroses matriks/DSP internal berbasis TypedArray jika ukuran bundle WASM OpenCV perlu dipangkas)*, `chart.js`, `recharts` *(terpasang di `package.json`; `chart.js` tetap menjadi standar untuk Live PPG Monitor & BiometricChart)*, `pg`, `bcryptjs`, `jose`, `zod`, `html-to-image` *(opsional, ekspor PNG)*.
- API: `fastapi`, `uvicorn`, `pydantic`, `scikit-learn`, `numpy`, `scipy` *(opsional untuk verifikasi statistik)*, `pandas` *(terpasang untuk sinkronisasi environment ML)*, `joblib`, `google-genai`, `python-dotenv`, `pytest`, `httpx`, `sqlalchemy`, `psycopg2-binary` *(catatan: layanan FastAPI tetap **stateless** dan **tidak mengakses database**)*.

---

## 5. Standar Coding & Arsitektur

### 5.1 Frontend & rPPG Edge Engine (`apps/web`)
- Next.js App Router, TypeScript `strict: true`, Tailwind, 100% responsif (mobile-first; uji 360px & 1280px).
- *Server Components* secara default; `"use client"` hanya untuk komponen interaktif (`/scan`, chart, simulator, form).
- **Semua token visual aplikasi dari CSS variables sesuai `DESIGN.md`** (halaman aplikasi tidak memakai hex hardcode; Landing `/` mengikuti palet Editorial Deep Teal & Mint di `DESIGN.md` §2.6). Warna status stres selalu lewat `RiskBadge` (ikon + teks).
- Setiap halaman/komponen data wajib punya **loading (skeleton), empty, dan error state** ramah pengguna beserta tombol "Coba lagi".
- **rPPG Edge Engine (`lib/rppg/` — milik A2):**
  - Gunakan `@mediapipe/tasks-vision` (`FaceLandmarker`) untuk mengunci ROI dahi dan kedua pipi secara presisi tiap frame.
  - Ekstraksi warna rata-rata RGB pada ROI (kanvas tersembunyi / `@techstark/opencv-js`), lalu terapkan algoritma **POS (*Plane-Orthogonal-to-Skin*)** + filter bandpass (`0.7–3.5 Hz`, setara 42–210 BPM) untuk ketahanan terhadap gerakan ringan & variasi cahaya.
  - Hitung metrik waktu-nyata: `BPM`, `RMSSD (ms)`, `SDNN (ms)`, `pNN50 (%)`, `LF/HF ratio`, dan `SQI (0–100%)`. Sertakan **tes unit** pada `posSignal.ts` & `hrvMetrics.ts` dengan sinyal sinus/IBI sintetis (membuktikan gelombang 1.2 Hz terbaca ≈ 72 BPM!).
  - Wajib menangani **penolakan izin kamera / tidak ada webcam / pencahayaan redup** dengan pesan ramah + tombol instan **"Gunakan Simulasi Sinyal Demo"**.
  - Matikan stream kamera (`track.stop()`) **segera** saat scan selesai atau pengguna berpindah halaman (`useEffect` cleanup).
- **Live PPG Monitor (`Chart.js`):** update dataset grafik secara langsung (tanpa memicu *re-render* React 30 kali per detik; mutasi array buffer + `chart.update('none')`), dan tampilkan angka BPM/HRV dengan font `JetBrains Mono` (`tabular-nums`).
- **Satu pintu data:** halaman tidak boleh memanggil `localStorage`/`fetch` langsung. Gunakan `lib/storage.ts` (`StorageAdapter`: `guestStorage` ↔ `remoteStorage`) dan `lib/api.ts` (FastAPI). Mode dipilih oleh `useSession()`.
- **Pemanggilan AI:** `NEXT_PUBLIC_API_BASE_URL` (prod: `/ai`, dev: `http://localhost:8000`). Saat Landing dimuat, kirim `GET /health` di latar belakang (*warm-up*).
- **What-If Recovery Simulator:** debounce ±250 ms, `AbortController`, auto-clamping sesuai `INPUT_RANGES` di `lib/constants.ts`.
- **Tanggal lokal:** check-in & streak memakai tanggal perangkat `YYYY-MM-DD` dari `lib/date.ts` (komponen tanggal lokal), **bukan** `toISOString().slice(0,10)` (UTC).
- **Aksesibilitas:** label di semua kontrol, fokus terlihat, kontras ≥ 4.5:1, `aria-live` untuk BPM/hasil simulator/error, grafik punya alternatif teks (`sr-only`).
- `localStorage` hanya menyimpan data Guest + tema + preferensi overlay; **jangan simpan token/kunci/video**. Gunakan kunci berversi: `cardiaedge:v1:{mode|scans|protocol|logs|theme|show-roi}`. Selalu bungkus dengan `try/catch`.

### 5.2 Data & Auth Layer (`apps/web/src/server`, `apps/web/src/app/api`) — milik A3
- **Route Handlers** memakai `export const runtime = "nodejs"`. Akses DB via `pg` `Pool` tunggal (`server/db.ts`) dari `DATABASE_URL`.
- **SQL wajib terparameter** (`$1, $2`). Dilarang menyusun SQL dengan string concatenation.
- **Isolasi data (wajib):** setiap fungsi repository menerima `userId` dari **sesi server** (bukan dari body/query client) dan **selalu** memfilter `WHERE user_id = $n`. Wajib ada tes yang membuktikan user A tidak bisa membaca/mengubah data user B.
- **Auth:** email + password. Hash dengan `bcryptjs` (cost 12). Sesi = JWT HS256 (`jose`) ditandatangani `AUTH_SECRET` (≥ 32 karakter acak), disimpan di cookie `ce_session` dengan `httpOnly`, `sameSite=lax`, `secure` di produksi, masa berlaku 7 hari. Normalisasi email ke huruf kecil.
- **Validasi input** semua Route Handler dengan `zod` (rentang sama dengan kontrak). Format error standar (`{ error: { code, message } }`).
- **Proteksi dasar:** (a) tolak request mutasi yang `Content-Type` bukan `application/json`; (b) cek header `Origin` sama dengan host; (c) rate limit in-memory untuk `/api/auth/login` & `/register` (10 percobaan / 15 menit / IP); (d) pesan gagal login generik ("Email atau kata sandi salah").
- **Jangan** log password, token, atau metrik scan biometrik pengguna.

### 5.3 Backend AI (`apps/api`) — milik A1
- **FastAPI + Pydantic v2**. Validasi ketat rentang biometrik (`heart_rate_bpm` 40–180, `rmssd_ms` 5–150, `sdnn_ms` 8–180, `pnn50_pct` 0–80, `lf_hf_ratio` 0.2–8.0, `sleep_hours` 2–12, `caffeine_cups` 0–8, enum `activity_context`).
- Artefak `.joblib`/`.json` **di-load sekali saat startup** (`lifespan`) ke `app.state`.
- **CORS** hanya dari env `CORS_ORIGINS` (dev: `http://localhost:3000`). Dilarang `*`.
- **Format error standar** + *exception handler* global (tanpa bocor stack trace). Kode: `VALIDATION_ERROR` (422), `RATE_LIMITED` (429), `MODEL_NOT_READY` (503), `INTERNAL_ERROR` (500).
- **Rate limit:** `/generate-plan` 10/menit/IP; `/analyze` & `/simulate` 60/menit/IP. IP klien dari `X-Forwarded-For` (IP pertama) dengan fallback `request.client.host`.
- **Produksi:** `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1` agar cache & rate limiter in-memory konsisten.
- **Cache** hasil `/generate-plan` untuk input identik (termasuk 3 preset demo) agar kuota Gemini aman saat presentasi panggung.
- **Gemini:** model dari env `GEMINI_MODEL` (default `gemini-2.5-flash`, jangan di-hardcode); *Structured Output* JSON + validasi Pydantic (`immediate_action` + tepat 7 hari regulasi, `day` 1–7 unik); timeout 15 dtk, retry 1x; gagal → **fallback statis per profil otonom** dengan `source: "fallback"` & **HTTP 200**. Prompt: Bahasa Indonesia, suportif, **tanpa diagnosis penyakit jantung/klaim medis/saran obat**.
- **Logika ML harus deterministik & dapat dijelaskan:** persentase Simpatetik vs Parasimpatetik, radar otonom, risk level, top triggers = aturan eksplisit (`rancangan.md` §5).

### 5.4 Machine Learning (`ml/`) — milik A1
- Seed tetap `random_state=42`. Versi `scikit-learn`, `numpy`, `joblib` **identik** di `ml/requirements.txt` dan `apps/api/requirements.txt`; versi Python dikunci (`.python-version`).
- **K-Means** hanya pada **7 fitur numerik** terstandarisasi (`cluster_scaler.joblib`), tanpa `activity_context`. **RandomForest** pada **8 fitur** (`rf_preprocessor.joblib`) dengan `min_samples_leaf=5`.
- **Mapping cluster → profil otonom berdasarkan centroid z-score**, simpan di `profile_map.json` (+ centroid skala asli). Tambahkan `assert` bahwa 4 profil otonom terpetakan ke 4 cluster berbeda.
- `train_model.py` mengekspor **6 artefak** ke `apps/api/app/models/`: `cluster_scaler.joblib`, `kmeans_profile.joblib`, `rf_preprocessor.joblib`, `rf_stress.joblib`, `profile_map.json`, `metrics.json` (R², MAE, 5-fold CV, baseline LinearRegression, silhouette, permutation importance, **`feature_ranges`** min/max data latih).
- **Sanity check** otomatis di akhir training: peningkatan `rmssd_ms` (+20 ms) dan penurunan `heart_rate_bpm` (-15 bpm) menurunkan `stress_score` (`delta_score < 0`), dan 3 preset demo menghasilkan profil serta tingkat risiko sesuai harapan.
- **Jangan menyetel ambang risiko diam-diam hanya agar preset lolos.** Jika ambang diubah, catat alasannya di `docs/model_card.md`.
- Dokumentasikan secara jujur asal dataset HRV (asli/hibrida/sintetis berbasis literatur Task Force ESC/NASPE) dan asal label di `docs/model_card.md`. Hindari *data leakage*.

### 5.5 Docker, Deploy & Operasional (VPS) — milik A1
- **Compose:** layanan `db` (postgres:16-alpine, volume `pgdata`, `healthcheck pg_isready`, init dari `docker/postgres/init.sql`), `api`, `web`, `caddy`. `web` `depends_on` `db: service_healthy`. `restart: unless-stopped` di semua layanan.
- **Image:** multi-stage; Next.js `output: "standalone"`; semua proses berjalan sebagai **user non-root**; `.dockerignore` mengecualikan `.env`, `node_modules`, `.git`, `ml/dataset`.
- **Rahasia** lewat `.env` di server (tidak masuk git). **Dilarang** menaruh rahasia di `ENV` Dockerfile atau `COPY .env`.
- **Jaringan:** hanya Caddy yang mempublikasikan port 80/443. `docker-compose.dev.yml` mempublikasikan `db` ke `127.0.0.1:5432` saja.
- **Hardening & Backup:** SSH key, `ufw` (22/80/443), rotasi log Docker, `scripts/backup_db.sh` (`pg_dump`) sebelum deploy besar dan submit.
- **Deploy:** `git pull && docker compose up -d --build`, lalu verifikasi `/ai/health`, halaman utama, dan alur demo.
- **Catatan HTTPS Webcam:** Browser **wajib** memakai **HTTPS** (atau `localhost`) untuk mengizinkan akses kamera `getUserMedia()`. Pastikan domain + TLS Caddy sudah aktif sebelum uji di VPS!

### 5.6 Testing Minimum
- **rPPG DSP (Web):** tes unit `posSignal.ts` & `hrvMetrics.ts` (sinyal sintetis 60 BPM & 90 BPM terbaca dengan galat < 2 BPM; perhitungan RMSSD & SDNN akurat).
- **API (`pytest`):** schema (rentang biometrik ditolak bila di luar batas), `ml_service` (skor stres 0–100, keseimbangan simpatetik+parasimpatetik = 100%, risk level & override), monotonisitas `/simulate`, 3 preset demo, fallback untuk 4 profil otonom, parser protokol pemulihan.
- **Data layer:** tes isolasi user A vs B, upsert `daily_logs` per tanggal, hapus semua data.
- **Web:** `npm run build` & `npm run lint` bersih; uji manual scan kamera di laptop & HP.

---

## 6. Panduan UI/UX (ringkasan; detail lengkap di `DESIGN.md`)
- Konsep **Dual-Surface** (`DESIGN.md` v3.1): Landing `/` memakai gaya **Editorial Deep Teal & Mint** (`#004B47`, `#DDEEEC`, `#0FA8A3`, `#FF5A52`) dengan `Lenis` smooth scroll & pinned hero parallax; halaman aplikasi (`/auth`, `/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`) memakai **Warm Editorial & Botanical Calm** — Kertas Udang (`--bg #D4C3A3`), Botanical Pine (`--primary #184635`), aksen Terracotta (`--accent #B3482C`), serta mode gelap **Obsidian Deep** (`--bg #0E1013`, `--primary #2DD4BF`, `--accent #F43F5E`).
- Font: `Plus Jakarta Sans` (heading), `Inter` (body), `Playfair Display` *normal & italic* (aksen hero & judul editorial), `JetBrains Mono` dengan `tabular-nums` (angka BPM, HRV, timer). Semua via `next/font`.
- Landing memuat **Pinned Hero + Sekuens Cara Kerja**, **Audit Ilmiah** (`data/sources.ts` bersumber terverifikasi), **4 Profil Otonom**, serta footer dengan atribusi visual (`data/photoCredits.ts`) & disclaimer non-diagnosis. Jangan memakai angka tanpa sumber.

---

## 7. Protokol Vibe Coding (Wajib Diikuti Agent)

### 7.1 Template Pembuka Sesi (disalin developer ke agent)
> "Saya **Anggota {1|2|3}**, mengerjakan **Step {n} — {nama tugas}**. Baca `AGENTS.md`, `rancangan.md` (bagian {x} & §10–12), dan `DESIGN.md` (jika menyentuh UI). Hanya ubah folder milik saya. Kerjakan bertahap, jalankan verifikasi, lalu beri catatan handoff."

> Panduan alur paralel per anggota (A1, A2, A3), diagram Sync Point (`Sync 0`–`Sync 5`), dan prompt siap-salin **Step 0 hingga Step 6** tersedia lengkap di `rancangan.md` §10–12.

### 7.2 Langkah Kerja Agent
1. **Identifikasi peran & step.** Pastikan file yang disentuh sesuai kepemilikan (Bagian 3). Jika tidak, berhenti dan laporkan.
2. **Baca kontrak.** Cek `rancangan.md` (API, skema DB, tipe, alur rPPG, acceptance criteria) dan `types.ts` sebelum menulis kode.
3. **Rencana singkat.** Tulis 3–6 butir rencana sebelum mengeksekusi.
4. **Kerjakan inkremental.** Satu sub-modul per giliran; jangan mengenerate seluruh aplikasi sekaligus; jangan menambah fitur di luar step.
5. **Verifikasi mandiri** (jalankan, jangan hanya menyarankan): `npm run build`, `npm run lint`, tes unit DSP, `pytest`, `curl`, atau `docker compose build`.
6. **Definition of Done** sebelum merge ke `main`:
   - (a) build/lint/tes hijau; (b) ada loading/empty/error state + fallback tanpa kamera; (c) responsif 360px & 1280px; (d) berfungsi di mode Guest **dan** Login; (e) disclaimer & aksesibilitas terpenuhi; (f) tanpa hex hardcode, tanpa rahasia di repo, stream kamera dimatikan bersih saat unmount.
7. **Jangan mengarang data.** Dilarang membuat statistik, kutipan, atau metrik akurasi palsu. Metrik ML dari `metrics.json` nyata; galat BPM hasil uji silang dari pengujian nyata di `user_testing.md`.
8. **Catatan handoff** di akhir setiap tugas: (a) file dibuat/diubah, (b) cara menjalankan/menguji, (c) env/endpoint/komponen baru, (d) hal yang belum selesai.

### 7.3 Larangan Keras
- Mengirim frame video/gambar wajah pengguna ke backend, API LLM, atau database.
- Memakai Supabase/Firebase/layanan BaaS apa pun.
- Memanggil database langsung dari client/browser.
- Menaruh `GEMINI_API_KEY`, `AUTH_SECRET`, atau kredensial DB di kode client / repo / image.
- Menyusun SQL dengan string concatenation.
- Menambah dependensi di luar whitelist tanpa kesepakatan.
- Mengedit folder anggota lain tanpa instruksi eksplisit.
- Membiarkan `main` dalam kondisi gagal build.

### 7.4 Prioritaskan Demoability (Panggung & Tanpa Kamera)
1. **Demo Panggung Langsung:** Halaman `/scan` harus mendukung **Mode Layar Proyektor** agar grafik gelombang denyut jantung juri terlihat tajam dari jarak jauh saat juri duduk di depan laptop.
2. **Demo Instan Tanpa Kamera (< 30 detik):** Tombol **"Simulasi Sinyal Demo"** (3 preset sinyal fisiologis) harus selalu berfungsi penuh—mengalirkan gelombang BVP sintetis ke monitor `Chart.js` selama beberapa detik lalu menghasilkan skor & protokol AI—sehingga juri yang menguji dari PC tanpa webcam tetap bisa menuntaskan seluruh alur meski Gemini gagal (fallback) dan memilih Guest.

---

## 8. Variabel Lingkungan (`.env.example`)

| Variabel | Dipakai oleh | Keterangan |
| :--- | :--- | :--- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | db | Kredensial database (password kuat di server) |
| `DATABASE_URL` | web (server only) | `postgresql://USER:PASS@db:5432/DB` |
| `AUTH_SECRET` | web (server only) | ≥ 32 karakter acak untuk menandatangani JWT |
| `NEXT_PUBLIC_API_BASE_URL` | web (publik) | Prod `/ai`; dev `http://localhost:8000` |
| `NEXT_PUBLIC_USE_MOCK_API` | web (publik) | `true` di fase awal, lalu `false` |
| `GEMINI_API_KEY` | api | Rahasia, jangan ke client |
| `GEMINI_MODEL` | api | Default `gemini-2.5-flash` |
| `CORS_ORIGINS` | api | Dev: `http://localhost:3000` |
| `SITE_ADDRESS` | caddy | Domain produksi (**wajib HTTPS agar webcam diizinkan browser**), atau `:80` untuk lokal |

> Catatan: variabel `NEXT_PUBLIC_*` ditanam **saat build** Next.js. Di Dockerfile web, set nilai default sebagai `ARG` (mis. `/ai`).
