# AGENTS.md — Instruksi Pengembangan DetoxNet (Techcomfest 2027)

Dokumen ini adalah panduan wajib bagi AI Coding Agent dalam membangun proyek **DetoxNet** oleh **tim beranggotakan 3 orang**. Baca seluruhnya sebelum menulis atau mengubah kode.

### Hierarki Sumber Kebenaran (jika ada konflik)
| Topik | Dokumen yang menang |
| :--- | :--- |
| Visual: token warna, tipografi, komponen, gerak | `DESIGN.md` |
| Kontrak data: API, skema DB, tipe, alur pengguna, roadmap | `rancangan.md` |
| Gaya kode, proses kerja, kepemilikan folder, aturan keamanan | `AGENTS.md` (dokumen ini) |

Jika perlu mengubah kontrak/token, **ubah dokumen sumbernya terlebih dahulu**, beri tahu 2 anggota lain, baru ubah kode.

---

## 1. Konteks Proyek & Aturan Lomba
- **Proyek:** DetoxNet — *AI-Powered Digital Wellbeing & Detox Companion*.
- **Kompetisi:** Web Application Competition Techcomfest 2027, Sub-Tema 3 *Smart Lifestyle & Digital Wellbeing* (SDG 3). Batas submit: **18 Des 2026 23.59 WIB** (target internal: 17 Des malam).
- **Bahasa Antarmuka:** Bahasa Indonesia (UI, pesan error, output Gemini). Nama kode/variabel/komentar teknis boleh Bahasa Inggris.
- **Aturan Kritis Rulebook:**
  1. **Monorepo Wajib:** frontend, backend, ML, skema DB, dan konfigurasi deploy dalam **satu repository GitHub**.
  2. **Tanpa Template Jadi:** dilarang menyalin template web utuh. UI dibangun kustom dengan **Tailwind CSS** (primitif ringan diizinkan: `lucide-react`, `recharts`).
  3. **Kode Mudah Dijelaskan:** ketiga anggota harus bisa menjelaskan kode dan model AI saat final. Kode modular, komentar singkat pada logika AI/algoritma, hindari *over-engineering*.
  4. **Keamanan Data:** jangan ekspos `GEMINI_API_KEY`, `AUTH_SECRET`, atau kredensial DB di client. `NEXT_PUBLIC_*` hanya untuk nilai publik. Jangan commit `.env`; sediakan `.env.example`.
  5. **Infrastruktur:** **PostgreSQL 16 mandiri (Docker)**, **BUKAN Supabase**. Deploy dengan **Docker Compose di VPS**, bukan serverless/PaaS proprietary.

### Prinsip Etika (wajib tercermin di UI)
- DetoxNet adalah **alat refleksi diri, bukan alat diagnosis medis**. Tampilkan disclaimer di hasil, dashboard, dan footer.
- Jika `risk_level = Severe` atau `show_professional_help = true`, tampilkan `ProfessionalHelpCard`. Gunakan bahasa suportif ("pola yang perlu perhatian"), jangan melabeli ("kecanduan parah"), jangan menakut-nakuti.
- **Mode Guest:** data hanya di `localStorage`, tidak dikirim ke database. Tampilkan banner bahwa data tersimpan lokal di browser ini dan tidak otomatis pindah saat membuat akun.
- Backend AI (`/analyze`, `/simulate`) **stateless** dan **tidak mencatat isi input** ke log.
- Tanpa *dark pattern*: tanpa hitungan mundur menekan, tanpa notifikasi agresif, tanpa *streak shaming*.

---

## 2. Arsitektur Ringkas

```text
Browser ──HTTPS──> Caddy (reverse proxy, TLS otomatis)
                     ├── /ai/*  ──> api  (FastAPI, STATELESS: ML + Gemini, tanpa DB)
                     └── /*     ──> web  (Next.js: halaman + Route Handlers)
                                        └──> db (PostgreSQL 16, hanya di jaringan internal Docker)
```
- **`api` (FastAPI)** hanya melakukan inferensi ML & generate rencana. Tidak menyentuh database, tidak mengenal sesi login.
- **`web` (Next.js)** menyajikan UI **dan** menjadi lapisan data/auth lewat Route Handlers (`apps/web/src/app/api/**`) yang berbicara ke PostgreSQL.
- Browser memanggil FastAPI lewat path same-origin `/ai/...` (tanpa CORS di produksi). Saat dev lokal, memanggil `http://localhost:8000` (CORS dari env).
- Port `db` dan `api` **tidak dipublikasikan** ke internet; hanya Caddy (80/443).

---

## 3. Pembagian Peran Tim & Kepemilikan Folder

| Peran | Fokus | Kepemilikan | Prefix Branch |
| :--- | :--- | :--- | :--- |
| **A1 — AI/ML, Backend & Infra** | Dataset, training, FastAPI, Gemini+fallback, `model_card`, **seluruh deploy (Docker, Caddy, VPS)** | `ml/**`, `apps/api/**`, `docs/model_card.md`, `docker-compose*.yml`, `Caddyfile`, `apps/web/Dockerfile`, `.dockerignore`, `scripts/**` | `feat/ai-*`, `feat/api-*`, `chore/infra-*` |
| **A2 — Frontend UI/UX** | Design system (`DESIGN.md`), Landing + hero, Assessment, Focus, **Settings (UI)**, Export Kartu, komponen UI, Video Demo | `DESIGN.md`, `apps/web/src/app/page.tsx`, `app/assessment/**`, `app/focus/**`, `app/settings/**`, `components/layout/**`, `components/ui/**`, `components/persona/**`, `components/export/**`, `src/data/**`, `app/globals.css`, `tailwind.config.*`, `public/**` | `feat/ui-*` |
| **A3 — Data, Auth & Core Integration** | Skema Postgres, auth, data layer, API client, Dashboard, What-If Simulator, Coach, User Testing | `docker/postgres/**`, `apps/web/src/server/**`, `apps/web/src/app/api/**`, `apps/web/src/lib/**`, `app/auth/**`, `app/dashboard/**`, `app/coach/**`, `components/charts/**`, `components/dashboard/**`, `components/coach/**`, `docs/user_testing.md` | `feat/data-*`, `feat/app-*` |

> Rebalancing dari versi sebelumnya: seluruh infra deploy dipindah ke A1 (beban ML/API A1 mereda setelah 3 Des), `/settings` UI dipindah ke A2, agar beban A3 tidak menumpuk. Jika tim sepakat lain, ubah tabel ini lebih dulu.

### Aturan Kolaborasi Git & Anti-Konflik
1. **Jangan mengedit folder milik anggota lain** tanpa instruksi eksplisit. Butuh perubahan lintas folder? Catat sebagai permintaan (handoff) untuk dikoordinasikan.
2. **File bersama** (`rancangan.md`, `AGENTS.md`, `DESIGN.md` [A2 memiliki], `apps/web/src/lib/types.ts`, `package.json`, `README.md`, `.env.example`): hanya diubah saat *Sync Point* atau setelah kesepakatan tim. `git pull origin main` sebelum setiap sesi.
3. **Branch:** `main` harus selalu bisa di-build (`npm run build` & `pytest` hijau). Fitur dikerjakan di branch sesuai prefix lalu di-*merge* lewat Pull Request setelah lolos verifikasi lokal.
4. **Commit message:** `tipe(area): ringkasan` (mis. `feat(api): tambah endpoint simulate`). Satu commit = satu perubahan logis.
5. **Mode Mock untuk kerja paralel:** A2 & A3 tidak menunggu backend A1. Gunakan `apps/web/src/lib/types.ts` + `mockApi.ts` dengan `NEXT_PUBLIC_USE_MOCK_API=true` di Minggu 1; ubah ke `false` pada Sync 2.

---

## 4. Struktur Monorepo

```text
detoxnet/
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
        ├── public/hero/*.webp
        └── src/
            ├── app/              # page.tsx [A2], assessment [A2], focus [A2], settings [A2],
            │                     # auth [A3], dashboard [A3], coach [A3], api/** [A3]
            ├── components/       # layout, ui, persona, export [A2] | charts, dashboard, coach [A3]
            ├── server/           # [A3] db.ts (pg Pool), session.ts, repositories/*, ratelimit.ts
            ├── lib/              # [A3] types.ts, constants.ts, mockApi.ts, api.ts, storage.ts, date.ts, streak.ts
            └── data/             # [A2] demoPresets.ts, sources.ts, photoCredits.ts
```

**Dependensi yang diizinkan (whitelist, jangan menambah tanpa kesepakatan):**
- Web: `next`, `react`, `typescript`, `tailwindcss`, `lucide-react`, `recharts`, `pg`, `bcryptjs`, `jose`, `zod`, `html-to-image` *(opsional, ekspor PNG)*.
- API: `fastapi`, `uvicorn`, `pydantic`, `scikit-learn`, `numpy`, `pandas` (hanya `ml/`), `joblib`, `google-genai`, `pytest`, `httpx`.

---

## 5. Standar Coding & Arsitektur

### 5.1 Frontend (`apps/web`)
- Next.js App Router, TypeScript `strict: true`, Tailwind, 100% responsif (mobile-first; uji 360px & 1280px).
- *Server Components* secara default; `"use client"` hanya untuk komponen interaktif.
- **Semua token visual dari CSS variables sesuai `DESIGN.md`**; dilarang hex hardcode di komponen. Warna risiko selalu lewat `RiskBadge` (ikon + teks).
- Setiap halaman/komponen data wajib punya **loading (skeleton), empty, dan error state** ramah pengguna beserta tombol "Coba lagi".
- **Satu pintu data:** halaman tidak boleh memanggil `localStorage`/`fetch` langsung. Gunakan `lib/storage.ts` (antarmuka `StorageAdapter` dengan dua implementasi: `guestStorage` ↔ `remoteStorage`) dan `lib/api.ts` (FastAPI). Mode dipilih oleh `useSession()`.
- **Pemanggilan AI:** `NEXT_PUBLIC_API_BASE_URL` (prod: `/ai`, dev: `http://localhost:8000`). Saat Landing dimuat, kirim `GET /health` di latar belakang (*warm-up* & indikator "Menyiapkan mesin AI…" bila > 3 detik).
- **What-If Simulator:** debounce ±250 ms, `AbortController` untuk membatalkan permintaan lama, **auto-clamping** (`social ≤ daily`), rentang slider diambil dari `lib/constants.ts` (`INPUT_RANGES`) yang sama dengan rentang data latih.
- **Tanggal lokal:** check-in & streak memakai tanggal perangkat `YYYY-MM-DD` dari `lib/date.ts` (berbasis `Intl.DateTimeFormat`/komponen tanggal lokal), **bukan** `toISOString().slice(0,10)` (UTC).
- **Hero & motion:** ikuti `DESIGN.md` §1.1–1.2 dan §5 (reduced-motion, tombol jeda, scrim, bobot foto).
- **Aksesibilitas:** label di semua kontrol, fokus terlihat, kontras ≥ 4.5:1, `aria-live` untuk hasil simulator/error, grafik punya alternatif teks.
- `localStorage` hanya menyimpan data Guest + tema; **jangan simpan token/kunci**. Gunakan kunci berversi: `detoxnet:v1:{mode|assessment|plan|logs|theme}`. Selalu bungkus akses dengan `try/catch` (mode privat browser bisa menolak).

### 5.2 Data & Auth Layer (`apps/web/src/server`, `apps/web/src/app/api`) — milik A3
- **Route Handlers** memakai `export const runtime = "nodejs"`. Akses DB via `pg` `Pool` tunggal (`server/db.ts`) dari `DATABASE_URL`.
- **SQL wajib terparameter** (`$1, $2`). Dilarang menyusun SQL dengan string concatenation.
- **Isolasi data (wajib):** setiap fungsi repository menerima `userId` dari **sesi server** (bukan dari body/query client) dan **selalu** memfilter `WHERE user_id = $n`. Wajib ada tes yang membuktikan user A tidak bisa membaca/mengubah data user B.
- **Auth:** email + password. Hash dengan `bcryptjs` (cost 12). Sesi = JWT HS256 (`jose`) ditandatangani `AUTH_SECRET` (≥ 32 karakter acak), disimpan di cookie `dn_session` dengan `httpOnly`, `sameSite=lax`, `secure` di produksi, masa berlaku 7 hari. Normalisasi email ke huruf kecil.
- **Validasi input** semua Route Handler dengan `zod` (rentang sama dengan kontrak). Pesan error mengikuti format standar (`{ error: { code, message } }`).
- **Proteksi dasar:** (a) tolak request mutasi yang `Content-Type` bukan `application/json`; (b) cek header `Origin` sama dengan host; (c) rate limit in-memory untuk `/api/auth/login` & `/register` (mis. 10 percobaan / 15 menit / IP); (d) pesan gagal login generik ("Email atau kata sandi salah").
- **Jangan** log password, token, atau isi assessment.
- Row Level Security PostgreSQL bersifat **opsional hardening** (Step 4+, jika waktu). Perlindungan utama = filter `user_id` di repository + tes isolasi.

### 5.3 Backend AI (`apps/api`) — milik A1
- **FastAPI + Pydantic v2**. Validasi ketat (rentang, enum `primary_platform`, `social_media_hours ≤ daily_screen_time_hours`).
- Artefak `.joblib`/`.json` **di-load sekali saat startup** (`lifespan`) ke `app.state`.
- **CORS** hanya dari env `CORS_ORIGINS` (dev: `http://localhost:3000`). Dilarang `*`. Di produksi lewat Caddy (same-origin) CORS praktis tidak terpakai.
- **Format error standar** + *exception handler* global (tanpa bocor stack trace). Kode: `VALIDATION_ERROR` (422), `RATE_LIMITED` (429), `MODEL_NOT_READY` (503), `INTERNAL_ERROR` (500).
- **Rate limit:** `/generate-plan` 10/menit/IP; `/analyze` & `/simulate` 60/menit/IP. IP klien dari `X-Forwarded-For` (IP pertama) dengan fallback `request.client.host`. Port API tidak terbuka publik, hanya Caddy yang meneruskan permintaan, sehingga header ini dapat dipercaya.
- **Produksi:** `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1` agar cache & rate limiter in-memory konsisten dalam satu proses.
- **Cache** hasil `/generate-plan` untuk input identik (3 preset demo) agar kuota Gemini tidak habis saat juri mencoba.
- **Gemini:** model dari env `GEMINI_MODEL` (default `gemini-2.5-flash`, jangan di-hardcode); *Structured Output* JSON + validasi Pydantic (tepat 7 hari, `day` 1–7 unik); timeout 15 dtk, retry 1x; gagal → **fallback statis per persona** dengan `source: "fallback"` & **HTTP 200**. Prompt: Bahasa Indonesia, suportif, **tanpa diagnosis/klaim medis/saran obat**, realistis untuk pelajar/mahasiswa.
- **Logika ML harus deterministik & dapat dijelaskan:** radar, risk level, top triggers = aturan eksplisit (`rancangan.md` §5).

### 5.4 Machine Learning (`ml/`) — milik A1
- Seed tetap `random_state=42`. Versi `scikit-learn`, `numpy`, `joblib` **identik** di `ml/requirements.txt` dan `apps/api/requirements.txt`; versi Python dikunci (`.python-version`).
- **K-Means** hanya pada **7 fitur numerik** terstandarisasi (`cluster_scaler.joblib`), tanpa `primary_platform`. **RandomForest** pada **8 fitur** (`rf_preprocessor.joblib`) dengan `min_samples_leaf=5`.
- **Mapping cluster → persona berdasarkan centroid z-score**, simpan di `persona_map.json` (+ centroid skala asli). Jangan pernah hardcode "cluster 1 = Doomscroller". Tambahkan `assert` bahwa 4 persona terpetakan ke 4 cluster berbeda.
- `train_model.py` mengekspor **6 artefak** ke `apps/api/app/models/`: `cluster_scaler.joblib`, `kmeans_persona.joblib`, `rf_preprocessor.joblib`, `rf_wellbeing.joblib`, `persona_map.json`, `metrics.json` (R², MAE, 5-fold CV, baseline LinearRegression, silhouette, permutation importance, **`feature_ranges`** min/max data latih).
- **Sanity check** otomatis di akhir training: monotonisitas perbaikan kebiasaan (`delta_score > 0`) dan 3 preset demo menghasilkan level risiko sesuai harapan.
- **Jangan menyetel ambang risiko/bobot secara diam-diam hanya agar preset lolos.** Jika ambang diubah, catat alasannya di `docs/model_card.md`.
- Dokumentasikan secara jujur asal dataset (asli/hibrida/sintetis) dan asal label di `docs/model_card.md`. Hindari *data leakage* (jangan memakai fitur input langsung dalam rumus target).

### 5.5 Docker, Deploy & Operasional (VPS) — milik A1
- **Compose:** layanan `db` (postgres:16-alpine, volume `pgdata`, `healthcheck pg_isready`, init dari `docker/postgres/init.sql`), `api`, `web`, `caddy`. `web` `depends_on` `db: service_healthy`. `restart: unless-stopped` di semua layanan.
- **Image:** multi-stage; Next.js `output: "standalone"`; semua proses berjalan sebagai **user non-root**; `.dockerignore` mengecualikan `.env`, `node_modules`, `.git`, `ml/dataset`.
- **Rahasia** lewat file `.env` di server (tidak masuk git) → `env_file`/`environment`. **Dilarang** menaruh rahasia di `ENV` Dockerfile atau `COPY .env`.
- **Jaringan:** hanya Caddy yang mempublikasikan port 80/443. `docker-compose.dev.yml` (dipakai eksplisit saat dev) mempublikasikan `db` ke `127.0.0.1:5432` saja.
- **Hardening VPS minimum:** login SSH dengan key (nonaktifkan password), firewall `ufw` hanya 22/80/443, update paket, rotasi log Docker (`max-size`), tanpa login root langsung.
- **Memori:** build Next.js bisa butuh RAM besar. VPS ≥ 2 GB, atau tambah swap 2 GB, atau build image di laptop/CI lalu pull.
- **Backup:** `scripts/backup_db.sh` menjalankan `pg_dump` ke file bertanggal; jalankan manual sebelum setiap deploy besar dan sebelum submit.
- **Deploy:** `git pull && docker compose up -d --build`, lalu verifikasi `/health`, halaman utama, dan alur demo.
- **Domain & TLS:** gunakan domain/subdomain agar Caddy mengeluarkan sertifikat otomatis. Pastikan DNS A-record sudah mengarah ke VPS sebelum hari submit.

### 5.6 Testing Minimum
- **API (`pytest`):** schema (di luar rentang & `social > daily` ditolak), `ml_service` (skor 0–100, risk level & override), monotonisitas `/simulate`, 3 preset demo, fallback untuk 4 persona, parser rencana 7 hari.
- **Data layer:** tes isolasi user A vs B, upsert `daily_logs` per tanggal, hapus semua data.
- **Web:** `npm run build` & `npm run lint` bersih; uji manual alur demo di HP.

---

## 6. Panduan UI/UX (ringkasan; detail lengkap di `DESIGN.md`)
- Konsep **"Warm Cinematic Editorial & Botanical Calm"**: palet Kertas Udang (`--bg #D4C3A3`) dan Botanical Pine (`--primary #184635`), aksen Terracotta (`--accent #B3482C`) hanya sebagai fill CTA/elemen besar.
- Font: `Plus Jakarta Sans` (heading), `Inter` (body), `Playfair Display` *italic* (aksen hero), `JetBrains Mono` (angka). Semua via `next/font`.
- Hero sinematik full-bleed + lembaran parallax naik; navbar adaptif; wajib tombol jeda & dukungan reduced-motion.
- Dark mode "Obsidian Deep" berbasis class + toggle; relevan dengan tema *late-night scrolling*.
- Landing memuat **Audit Ilmiah** (2–3 statistik **bersumber**: nama sumber, tahun, tautan) dan **Arketipe** (4 persona). Jangan memakai angka tanpa sumber.
- Satu CTA utama per layar; card lega; micro-interaction halus.

---

## 7. Protokol Vibe Coding (Wajib Diikuti Agent)

### 7.1 Template Pembuka Sesi (disalin developer ke agent)
> "Saya **Anggota {1|2|3}**, mengerjakan **Step {n} — {nama tugas}**. Baca `AGENTS.md`, `rancangan.md` (bagian {x}), dan `DESIGN.md` (jika menyentuh UI). Hanya ubah folder milik saya. Kerjakan bertahap, jalankan verifikasi, lalu beri catatan handoff."

### 7.2 Langkah Kerja Agent
1. **Identifikasi peran & step.** Pastikan file yang disentuh sesuai kepemilikan (Bagian 3). Jika tidak, berhenti dan laporkan.
2. **Baca kontrak.** Cek `rancangan.md` (API, skema DB, tipe, acceptance criteria) dan `types.ts` sebelum menulis kode.
3. **Rencana singkat.** Tulis 3–6 butir rencana (file yang dibuat/diubah) sebelum mengeksekusi.
4. **Kerjakan inkremental.** Satu sub-modul per giliran; jangan mengenerate seluruh aplikasi sekaligus; jangan menambah fitur di luar step.
5. **Verifikasi mandiri** (jalankan, jangan hanya menyarankan): `npm run build`, `npm run lint`, `pytest`, `curl`, atau `docker compose build`.
6. **Definition of Done** sebelum merge ke `main`:
   - (a) build/lint/pytest hijau; (b) ada loading/empty/error state; (c) responsif 360px & 1280px; (d) berfungsi di mode Guest **dan** Login (jika relevan); (e) disclaimer & aksesibilitas terpenuhi; (f) tanpa hex hardcode, tanpa rahasia di repo; (g) acceptance criteria fitur di `rancangan.md` terpenuhi.
7. **Jangan mengarang data.** Dilarang membuat statistik, kutipan, atau metrik model palsu. Metrik dari `metrics.json` nyata; statistik UI dari sumber terverifikasi.
8. **Catatan handoff** di akhir setiap tugas: (a) file dibuat/diubah, (b) cara menjalankan/menguji, (c) env/endpoint/komponen baru yang perlu diketahui anggota lain, (d) hal yang belum selesai.

### 7.3 Larangan Keras
- Memakai Supabase/Firebase/layanan BaaS apa pun.
- Memanggil database langsung dari client/browser.
- Menaruh `GEMINI_API_KEY`, `AUTH_SECRET`, atau kredensial DB di kode client / repo / image.
- Menyusun SQL dengan string concatenation.
- Menambah dependensi di luar whitelist tanpa kesepakatan.
- Mengedit folder anggota lain tanpa instruksi eksplisit.
- Membiarkan `main` dalam kondisi gagal build.

### 7.4 Prioritaskan Demoability
Tombol **"Isi Data Demo"** harus selalu berfungsi sehingga juri menyelesaikan alur AI **< 30 detik**. Alur demo harus tetap jalan saat Gemini gagal (fallback) dan saat pengguna memilih Guest (tanpa akun).

---

## 8. Variabel Lingkungan (`.env.example`)

| Variabel | Dipakai oleh | Keterangan |
| :--- | :--- | :--- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | db | Kredensial database (password kuat di server) |
| `DATABASE_URL` | web (server only) | `postgresql://USER:PASS@db:5432/DB` |
| `AUTH_SECRET` | web (server only) | ≥ 32 karakter acak untuk menandatangani JWT |
| `NEXT_PUBLIC_API_BASE_URL` | web (publik) | Prod `/ai`; dev `http://localhost:8000` |
| `NEXT_PUBLIC_USE_MOCK_API` | web (publik) | `true` selama Minggu 1, lalu `false` |
| `GEMINI_API_KEY` | api | Rahasia, jangan ke client |
| `GEMINI_MODEL` | api | Default `gemini-2.5-flash` |
| `CORS_ORIGINS` | api | Dev: `http://localhost:3000` |
| `SITE_ADDRESS` | caddy | Domain produksi, atau `:80` untuk lokal |

> Catatan: variabel `NEXT_PUBLIC_*` ditanam **saat build** Next.js. Di Dockerfile web, set nilai default sebagai `ARG` (mis. `/ai`).
