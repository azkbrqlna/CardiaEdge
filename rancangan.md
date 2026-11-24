# Rancangan Lengkap Aplikasi Web: DetoxNet (Revisi 4 — Tim 3 Orang)

> **Kompetisi:** Web Application Competition Techcomfest 2027
> **Tema Utama:** *Champions of the Deep: Pioneer of Ultimate Tech Core*
> **Sub-Tema:** Sub-Tema 3 — *Smart Lifestyle & Digital Wellbeing* (SDG 3: *Good Health and Well-being*)
> **Format Tim:** 3 Orang (Jalur Paralel: AI/Backend, Frontend UI/UX, Database & Integration)
> **Batas Pengumpulan Karya:** 18 Desember 2026 (23.59 WIB)

---

## 1. Ringkasan Eksekutif & Solusi

### Permasalahan
Mayoritas pengguna internet (khususnya pelajar dan mahasiswa) menyadari *screen time* mereka tinggi, tetapi fitur bawaan gawai hanya menampilkan angka statistik pasif tanpa menjelaskan **pola perilaku** maupun **langkah perbaikan yang realistis**.

### Solusi (DetoxNet)
Aplikasi web berbasis AI (*Machine Learning* + *Generative AI*) yang:
1. Menganalisis kebiasaan digital (*screen time*, platform dominan, *late-night scrolling*, jam tidur, FOMO, stres, notifikasi).
2. Mengelompokkan pengguna ke **Persona Digital** (*K-Means*) dan memprediksi **Digital Wellbeing Score (0--100)** serta **Tingkat Risiko** (*Random Forest* + aturan ambang).
3. Menyusun **Rencana Detoks 7 Hari (AI Detox Coach)** yang personal, dapat dilacak lewat *Daily Check-in* & *Streak*.
4. Menyediakan **What-If Simulator** untuk melihat dampak perubahan kebiasaan terhadap skor secara *real-time*.

### Positioning & Batasan (wajib dikomunikasikan jujur)
- DetoxNet adalah **alat refleksi diri dan edukasi**, **bukan alat diagnosis** gangguan mental atau kecanduan klinis.
- Skor adalah **indeks wellbeing digital** berbasis pola data, bukan ukuran klinis.
- Untuk hasil berisiko tinggi, aplikasi mengarahkan pengguna ke bantuan profesional.

### Narasi Tema & Desain "Warm Cinematic Editorial & Botanical Calm"
Metafora **"menyelam ke dalam kebiasaan digitalmu"**: Persona = "penghuni kedalaman" yang kamu temukan; Detox Plan = "perjalanan naik ke permukaan"; Streak = "napas panjang".
- **Arah Visual & Palet:** Latar belakang mengusung nuansa **Warm Ceramic Linen (`#F6F4EF`)** yang menenangkan mata dan berpadu alami dengan aksen **Deep Botanical Pine (`#1D4A38`)** serta **Warm Terracotta Clay (`#C86749`)**, dipadukan dengan tipografi proporsional `Plus Jakarta Sans` dan aksen reflektif `Playfair Display` Italic.
- **Hero Full-Bleed Photographic Background & Pure Flat Parallax:** Bagian atas hero menggunakan latar belakang fotografi sinematik resolusi tinggi yang berganti dinamis (*auto-crossfade*) memperlihatkan realitas waktu layar (gulir larut malam di kamar tidur, kelelahan layar meja kerja, hingga momen pemulihan sadar). Menghilangkan bentuk *overlay/card drawer* (tidak ada sudut melengkung, tidak ada bayangan tebal melayang, tidak ada pegangan tirai, dan tanpa lapisan film gelap buatan). Menggunakan **Efek Parallax Rata Murni**: latar belakang foto bergerak pada kecepatan 0.45x scroll (`translate3d(0, scrollY * 0.45px, 0)`), teks judul melayang halus (0.2x scroll), dan section berikutnya (Audit Ilmiah) naik secara rata dan bersih (`border-t hairline-border`) melintasi hero dengan kedalaman optis editorial tanpa terkesan seperti modal/overlay buatan.
- **Navbar Adaptif Berpindah Mode:** Di puncak halaman, navbar bernuansa transparan kaca gelap menyatu dengan foto hero. Saat lembaran tirai meluncur naik menutup hero, navbar bertransisi secara mulus menjadi bilah frosted linen dengan teks gelap berbobot.
- **Karakter Produk Nyata:** Antarmuka disajikan secara otentik sebagai produk siap pakai profesional. Stempel atau banner metadata kompetisi dihilangkan dari tampilan hero agar pengalaman pengguna terasa nyata, kredibel, dan berfokus penuh pada nilai kesehatan mental pengguna (penyebutan kompetisi hanya dicantumkan secara elegan pada catatan kaki).

---

## 2. Daftar Fitur

### A. Fitur Utama (MVP — Wajib Selesai Duluan)
1. **Landing Page & Auth**
   - Penjelasan masalah + bagian "Mengapa ini penting" (2--3 statistik **bersumber**), demo singkat, login/register via Supabase Auth, serta **Guest/Demo Mode** (tanpa penyimpanan server).
   - Pada mode Guest, tampilkan info singkat bahwa data tersimpan lokal di browser (`localStorage`) dan tidak otomatis disinkronkan saat membuat akun.
2. **Digital Habit Assessment (Multi-Step Form, 4 langkah)**
   - Langkah 1: Screen time & media sosial (dengan validasi `social_media_hours <= daily_screen_time_hours`). Langkah 2: Tidur & late-night scrolling. Langkah 3: FOMO, stres, notifikasi. Langkah 4: Platform utama + ringkasan sebelum kirim.
   - **Tombol "Isi Data Demo" (3 preset):** *Mahasiswa Begadang (High Risk)*, *Pekerja Sibuk (Moderate)*, *Pengguna Seimbang (Low Risk)*.
3. **AI Digital Persona & Risk Analyzer**
   - Output: Nama Persona, *Wellbeing Score*, *Risk Level*, radar metrics, *Top Trigger Factors*, flag `show_professional_help`.
4. **Interactive Wellbeing Dashboard**
   - *Score Gauge*, *Radar Chart* (Tidur, Fokus, Kontrol Layar, Ketenangan Mental), *Line Chart* progres mingguan (dari `daily_logs`), disclaimer.
5. **AI Detox Coach (7-Day Plan)**
   - 7 misi harian (judul, deskripsi, alternatif luring, estimasi menit). Label sumber: "Dibuat oleh AI" atau "Rencana standar" bila fallback.
6. **Daily Check-in & Streak Tracker**
   - Centang misi, catat *screen time* aktual & mood (1--5) memakai **tanggal lokal pengguna**, bangun streak. Pesan suportif saat streak putus.
7. **Pengaturan & Privasi (`/settings`)**
   - Toggle Mode Malam (Dark Mode), status akun/Guest, serta tombol **"Hapus semua data saya"** (menghapus data user dari Supabase atau membersihkan `localStorage` pada Guest).

### B. Fitur Nilai Plus (Pembeda di Final)
1. **What-If Simulator:** slider (screen time, sosial media, jam tidur, late-night scrolling, notifikasi) dengan **auto-clamping** (`social <= daily`) dan debounce $\pm 250$ ms ke `/simulate` untuk menampilkan skor baru & selisih (*delta*).
2. **Focus & Eye-Care Timer:** Pomodoro 25/5, pengingat 20-20-20, *ambient sound* ringan (Web Audio API, default mati).
3. **Export Kartu Persona:** unduh ringkasan (gambar/Print PDF).
4. **Mode Malam (Dark Mode):** relevan dengan tema *late-night scrolling*.

---

## 3. Rancangan AI Modeling (`ml/`)

### 3.1 Dataset & Pemetaan Kolom (LAKUKAN PERTAMA, sebelum training)
- **Kandidat Dataset 1:** [Social Media Addiction & Mental Wellbeing Dataset (Kaggle)](https://www.kaggle.com/datasets/harpartapsingh13/social-media-addiction-and-mental-wellbeing-dataset)
- **Kandidat Dataset 2:** [Social Media, Screen Time & Mental Health 2026 (Kaggle)](https://www.kaggle.com/datasets/uditjain13/social-media-screen-time-and-mental-health-2026)

**Langkah wajib (Hari 1--2 oleh Anggota 1):**
1. Unduh kedua dataset, cek lisensi, jumlah baris, distribusi nilai, *missing values*, dan keaslian data (banyak dataset 2025/2026 di Kaggle merupakan data sintetis; jika demikian, catat jujur di `docs/model_card.md`).
2. **Jangan menggabungkan secara horizontal (*merge* per baris)** dua dataset yang berasal dari responden berbeda. Pilih **satu dataset utama** yang paling lengkap menutup fitur inti (`daily_screen_time_hours`, `social_media_hours`, `sleep_hours`, `stress_level`, `primary_platform`), lalu isi tabel di `ml/column_mapping.md`:

| Fitur form (8) | Kolom dataset utama | Status (ada / proksi / sintesis berkorelasi) | Strategi |
| :--- | :--- | :--- | :--- |
| `daily_screen_time_hours` | ... | ... | ... |
| `social_media_hours` | ... | ... | ... |
| `sleep_hours` | ... | ... | ... |
| `late_night_scrolling` | ... | ... | ... |
| `fomo_score` | ... | ... | ... |
| `stress_level` | ... | ... | ... |
| `notifications_per_day` | ... | ... | ... |
| `primary_platform` | ... | ... | ... |

3. **Pendekatan Hibrida (diutamakan jika ada fitur yang kosong):** Pertahankan seluruh kolom asli dari dataset utama, lalu **sintesis hanya kolom yang tidak tersedia secara berkorelasi** (mis. membangkitkan `late_night_scrolling` dari korelasi negatif dengan `sleep_hours` dan positif dengan `social_media_hours` ditambah *Gaussian noise* terkontrol). Catat secara eksplisit kolom mana yang asli vs sintesis di `docs/model_card.md`.
4. **Pastikan representasi `Gaming` & konsistensi data:** Pastikan data latih selalu memenuhi `social_media_hours <= daily_screen_time_hours` dan memiliki sampel kategori `Gaming` (termasuk pola *screen time* tinggi tetapi *social media* rendah).
5. Jika kedua dataset tidak mencukupi sama sekali, baru jalankan **Strategi B** (data sintetis penuh) secara transparan.

### 3.2 Fitur Input Model (8 fitur)
1. `daily_screen_time_hours` (float, 0--18)
2. `social_media_hours` (float, 0--16; **harus `<= daily_screen_time_hours`**, divalidasi di UI, API, dan DB)
3. `sleep_hours` (float, 2--12)
4. `late_night_scrolling` (int, 0 = Tidak pernah ... 5 = Setiap malam)
5. `fomo_score` (int, 1--10)
6. `stress_level` (int, 1--10)
7. `notifications_per_day` (int, 10--300)
8. `primary_platform` (enum: `TikTok`, `Instagram`, `YouTube`, `X/Twitter`, `Gaming`)

### 3.3 Strategi Label `wellbeing_score` (jujur & bebas *data leakage*)
Dataset Kaggle tidak menyediakan kolom `wellbeing_score` 0--100 siap pakai. Pilih salah satu strategi:

- **Strategi A (diutamakan, bila dataset memiliki kolom *outcome* terpisah):** bentuk skor dari kolom target yang **bukan** merupakan bagian dari 8 fitur input (mis. *addiction score*, *life satisfaction*, *sleep quality*, atau skor kesehatan mental terpisah) lewat normalisasi min-max dan penggabungan berbobot, mis.:
  $$
  \text{wellbeing} = 100 \times \left(0.5 \cdot \text{mental\_norm} + 0.3 \cdot (1 - \text{addiction\_norm}) + 0.2 \cdot \text{sleep\_quality\_norm}\right)
  $$
  **Peringatan *Data Leakage*:** Jangan memakai fitur input seperti `stress_level` atau `sleep_hours` langsung di dalam rumus target Strategi A (atau kolom target yang secara matematis hanya merupakan turunan linear dari `stress_level`), karena hal itu membuat $R^2$ palsu mendekati $0.99$ dan mengabaikan fitur lain. Dokumentasikan bobot dan cek korelasinya di `notebook.ipynb`.
- **Strategi B (fallback, bila kolom *outcome* tidak tersedia):** definisikan **indeks komposit berbasis literatur** (mis. rekomendasi tidur 7--9 jam, batas screen time) + *noise* terkontrol, lalu latih Random Forest sebagai *surrogate model*.

**Catatan kejujuran untuk README & `model_card.md`:** pada Strategi B (atau pendekatan hibrida), jelaskan terbuka bahwa model mempelajari pola interaksi non-linier dari data/indeks komposit (bukan "kebenaran klinis"). Juri menghargai kejujuran metodologi; **jangan** mengklaim akurasi klinis.

### 3.4 Pipeline Model (Scikit-Learn)
Pastikan versi `scikit-learn`, `numpy`, dan `joblib` di-pin identik antara `ml/requirements.txt` dan `apps/api/requirements.txt`.

1. **Model 1 — Persona Clustering (`cluster_scaler.joblib` + `kmeans_persona.joblib`):**
   - **Input:** hanya **7 fitur numerik perilaku** (tanpa `primary_platform`), distandarisasi dengan `StandardScaler` (`cluster_scaler.joblib`). Pemisahan ini mencegah jarak Euclidean didominasi oleh hasil `OneHotEncoder` platform sehingga cluster murni mencerminkan kebiasaan digital.
   - `KMeans(n_clusters=4, random_state=42, n_init=10)`.
   - **Justifikasi $k=4$:** tampilkan kurva *elbow* dan *silhouette score* untuk $k=2..8$ di `notebook.ipynb`. Pilih $k=4$ jika wajar secara metrik **dan** interpretabel; bila metrik jelas menolak, jelaskan *trade-off*.
   - **Mapping cluster ke persona otomatis berdasarkan centroid terstandarisasi (z-score):** hitung skor pemetaan di ruang z-score (bukan nilai mentah, agar `notifications_per_day` berskala 10--300 tidak menenggelamkan `fomo_score` berskala 1--10), lalu simpan hasil beserta ringkasan centroid skala asli ke `persona_map.json`:

| Urutan | Persona | Aturan penentuan dari centroid (ruang z-score) |
| :--- | :--- | :--- |
| 1 | **Late-Night Doomscroller** | Cluster dengan $z(\text{late\_night\_scrolling}) - 0.5 \cdot z(\text{sleep\_hours})$ tertinggi |
| 2 | **Notification Chaser** | Dari sisa cluster, yang $z(\text{notifications\_per\_day}) + z(\text{fomo\_score})$ tertinggi |
| 3 | **Digital Overwhelmed** | Dari sisa cluster, yang $z(\text{daily\_screen\_time\_hours}) + z(\text{stress\_level})$ tertinggi |
| 4 | **Mindful Navigator** | Cluster sisanya (pola paling seimbang) |

   Urutan penentuan bersifat *greedy* tanpa tumpang tindih. `persona_map.json` juga menyimpan `persona_summary` dan centroid skala asli untuk ditampilkan di `docs/model_card.md`.

2. **Model 2 — Wellbeing Predictor (`rf_preprocessor.joblib` + `rf_wellbeing.joblib`):**
   - **Input:** seluruh **8 fitur** (7 numerik via `StandardScaler` + `primary_platform` via `OneHotEncoder(handle_unknown="ignore")`).
   - `RandomForestRegressor(n_estimators=200, max_depth=10, min_samples_leaf=5, random_state=42)`. Parameter `min_samples_leaf=5` menjaga permukaan prediksi lebih halus untuk *What-If Simulator*.
   - **Evaluasi wajib** (simpan ke `metrics.json`, tampilkan di README): split train/test 80/20 + 5-fold CV; **$R^2$, MAE**; **baseline `LinearRegression`** sebagai pembanding; *permutation importance*.
   - Skor dibulatkan 1 desimal dan di-*clip* ke rentang 0--100.

3. **Sanity Check Wajib di Akhir `train_model.py`:**
   - **Uji Monotonisitas Simulator:** periksa bahwa memperbaiki kebiasaan secara nyata (mis. screen time $10 \rightarrow 5$ jam, tidur $5 \rightarrow 7.5$ jam, late-night $4 \rightarrow 1$) menghasilkan `delta_score > 0`.
   - **Uji 3 Preset Demo:** pastikan preset *Mahasiswa Begadang*, *Pekerja Sibuk*, dan *Pengguna Seimbang* menghasilkan kategori risiko sesuai harapan (`High`/`Severe`, `Moderate`, `Low`).

4. **Risk Level (deterministik, mudah dijelaskan):**
   - Dari skor: `Low` ($\ge 75$), `Moderate` ($55 - 74.9$), `High` ($35 - 54.9$), `Severe` ($< 35$).
   - **Aturan override keselamatan:** jika `stress_level >= 9` **dan** `sleep_hours < 4.5` maka minimal `High`. Jika hasil `Severe` atau `stress_level >= 9` maka `show_professional_help = true`.

### 3.5 Radar Metrics (fungsi deterministik 0--100, makin tinggi makin baik)
Dihitung di `ml_service.py` (bukan ML), sehingga mudah dijelaskan:

```text
sleep_health     = 100 jika 7 <= sleep <= 9; selain itu max(0, 100 - 25 * jarak_ke_rentang_7_9)
screen_control   = 100 * (1 - min(1, 0.6 * daily / 14 + 0.4 * social / 10))
focus_stability  = 100 * (1 - min(1, 0.5 * notif / 200 + 0.5 * fomo / 10))
mental_calm      = 100 * (1 - (0.6 * (stress - 1) / 9 + 0.4 * late_night / 5))
```
Semua nilai dibulatkan ke bilangan bulat. Konstanta ini boleh dituning, namun harus tercatat di `docs/model_card.md`.

### 3.6 Top Trigger Factors (aturan + kontribusi)
Pilih maksimum 3 trigger, urut prioritas berdasarkan seberapa jauh nilai input melampaui ambang:

| Kondisi | Teks trigger (Bahasa Indonesia) |
| :--- | :--- |
| `late_night_scrolling >= 4` | "Sering scrolling larut malam" |
| `sleep_hours < 7` | "Jam tidur di bawah rekomendasi 7 jam" |
| `daily_screen_time_hours >= 8` | "Durasi layar harian sangat tinggi" |
| `social_media_hours >= 4` | "Waktu media sosial melebihi 4 jam" |
| `notifications_per_day >= 120` | "Notifikasi sangat sering mengganggu" |
| `fomo_score >= 7` | "FOMO tinggi mendorong cek ponsel berulang" |
| `stress_level >= 7` | "Tingkat stres tinggi" |

Jika tidak ada kondisi terpenuhi, tampilkan: "Kebiasaan digitalmu relatif seimbang".

### 3.7 Generative AI — AI Detox Coach (`llm_service.py`)
- **Model:** dibaca dari env `GEMINI_MODEL` (default `gemini-2.5-flash`) via `google-genai` SDK.
- **Input prompt:** persona, `wellbeing_score`, `risk_level`, `primary_platform`, `top_triggers`, `late_night_scrolling`, `sleep_hours`.
- **Aturan prompt:** Bahasa Indonesia; nada suportif & non-menghakimi; **tanpa diagnosis/klaim medis/saran obat**; aktivitas realistis untuk pelajar/mahasiswa; progres bertahap (hari 1 ringan hingga hari 7 konsolidasi); durasi 5--45 menit; sesuaikan dengan platform utama.
- **Output:** JSON Array **tepat 7 objek**: `day` (1--7 unik), `title`, `description`, `offline_alternative`, `estimated_minutes`. Divalidasi Pydantic; jika gagal, retry 1x, lalu fallback.
- **Fallback (`fallback_plans.py`):** satu rencana statis berkualitas untuk **tiap persona** (4 rencana), disesuaikan sedikit dengan `primary_platform`. Respons ditandai `source: "fallback"`.
- **Cache & rate limit:** cache in-memory berdasarkan hash input; 10 req/menit/IP (membaca `X-Forwarded-For`, 1 worker).

---

## 4. Desain Database (Supabase / PostgreSQL)

Simpan di `supabase/schema.sql`. Skrip bersifat **idempoten** (dapat dijalankan ulang dari nol tanpa error).

```sql
-- =====================================================
-- 1. PROFILES
-- =====================================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- Buat profil otomatis saat user baru mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================
-- 2. ASSESSMENTS (input + hasil AI)
-- =====================================================
create table if not exists public.assessments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  daily_screen_time_hours numeric not null check (daily_screen_time_hours between 0 and 18),
  social_media_hours numeric not null check (social_media_hours between 0 and 16),
  sleep_hours numeric not null check (sleep_hours between 2 and 12),
  late_night_scrolling int not null check (late_night_scrolling between 0 and 5),
  fomo_score int not null check (fomo_score between 1 and 10),
  stress_level int not null check (stress_level between 1 and 10),
  notifications_per_day int not null check (notifications_per_day between 10 and 300),
  primary_platform text not null
    check (primary_platform in ('TikTok','Instagram','YouTube','X/Twitter','Gaming')),
  -- Konsistensi lintas kolom
  check (social_media_hours <= daily_screen_time_hours),
  -- Hasil prediksi AI
  persona_id int not null,
  persona_name text not null,
  persona_summary text not null,
  wellbeing_score numeric not null check (wellbeing_score between 0 and 100),
  risk_level text not null check (risk_level in ('Low','Moderate','High','Severe')),
  radar_metrics jsonb not null default '{}'::jsonb,
  top_triggers jsonb not null default '[]'::jsonb,
  show_professional_help boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now())
);
create index if not exists idx_assessments_user_created
  on public.assessments (user_id, created_at desc);

-- =====================================================
-- 3. DETOX_PLANS (7 baris per assessment)
-- =====================================================
create table if not exists public.detox_plans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  assessment_id uuid references public.assessments on delete cascade not null,
  day_number int not null check (day_number between 1 and 7),
  title text not null,
  description text not null,
  offline_alternative text not null,
  estimated_minutes int not null default 15 check (estimated_minutes between 1 and 120),
  source text not null default 'gemini' check (source in ('gemini','fallback')),
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc'::text, now()),
  unique (assessment_id, day_number)
);

-- =====================================================
-- 4. DAILY_LOGS
-- =====================================================
create table if not exists public.daily_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  -- Frontend wajib mengirim tanggal lokal (YYYY-MM-DD) agar tidak terkena selisih UTC
  log_date date not null,
  actual_screen_time_hours numeric not null check (actual_screen_time_hours between 0 and 24),
  mood_score int check (mood_score between 1 and 5),
  notes text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  unique (user_id, log_date)
);

-- =====================================================
-- RLS: aktif di semua tabel (idempoten)
-- =====================================================
alter table public.profiles    enable row level security;
alter table public.assessments enable row level security;
alter table public.detox_plans enable row level security;
alter table public.daily_logs  enable row level security;

-- profiles (id = auth.uid(); insert dilakukan trigger, bukan client)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- assessments
drop policy if exists "assessments_select_own" on public.assessments;
create policy "assessments_select_own" on public.assessments
  for select using (auth.uid() = user_id);

drop policy if exists "assessments_insert_own" on public.assessments;
create policy "assessments_insert_own" on public.assessments
  for insert with check (auth.uid() = user_id);

drop policy if exists "assessments_delete_own" on public.assessments;
create policy "assessments_delete_own" on public.assessments
  for delete using (auth.uid() = user_id);

-- detox_plans (butuh update untuk is_completed)
drop policy if exists "plans_select_own" on public.detox_plans;
create policy "plans_select_own" on public.detox_plans
  for select using (auth.uid() = user_id);

drop policy if exists "plans_insert_own" on public.detox_plans;
create policy "plans_insert_own" on public.detox_plans
  for insert with check (auth.uid() = user_id);

drop policy if exists "plans_update_own" on public.detox_plans;
create policy "plans_update_own" on public.detox_plans
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "plans_delete_own" on public.detox_plans;
create policy "plans_delete_own" on public.detox_plans
  for delete using (auth.uid() = user_id);

-- daily_logs
drop policy if exists "logs_select_own" on public.daily_logs;
create policy "logs_select_own" on public.daily_logs
  for select using (auth.uid() = user_id);

drop policy if exists "logs_insert_own" on public.daily_logs;
create policy "logs_insert_own" on public.daily_logs
  for insert with check (auth.uid() = user_id);

drop policy if exists "logs_update_own" on public.daily_logs;
create policy "logs_update_own" on public.daily_logs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "logs_delete_own" on public.daily_logs;
create policy "logs_delete_own" on public.daily_logs
  for delete using (auth.uid() = user_id);
```

**Definisi streak:** jumlah hari berurutan (sampai tanggal lokal hari ini atau kemarin) yang memiliki baris di `daily_logs`. Sumber kebenaran = `daily_logs`; `profiles.current_streak` / `longest_streak` hanyalah *cache* yang diperbarui aplikasi setelah check-in. Mode Guest menyimpan log di `localStorage` dengan logika dan tanggal lokal yang sama.

**Hak hapus data:** sediakan tombol "Hapus semua data saya" di halaman `/settings` (menghapus baris pengguna dari `assessments`, `detox_plans`, `daily_logs` dan mereset streak ke `0`, atau membersihkan `localStorage` pada Guest).

---

## 5. Kontrak API Backend (`apps/api`)

Base URL lokal: `http://localhost:8000`. Semua endpoint `/api/v1/*` memakai JSON.

### Skema umum
`AnalysisInput` (dipakai di `/analyze`, `/simulate`, `/generate-plan`):
```json
{
  "daily_screen_time_hours": 9.5,
  "social_media_hours": 5.0,
  "sleep_hours": 5.5,
  "late_night_scrolling": 4,
  "fomo_score": 8,
  "stress_level": 7,
  "notifications_per_day": 140,
  "primary_platform": "TikTok"
}
```
Validasi: rentang sesuai Bagian 3.2, `social_media_hours <= daily_screen_time_hours`, `primary_platform` merupakan anggota enum.

### Format Error Standar
HTTP 4xx/5xx dengan body:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Jam media sosial tidak boleh melebihi total screen time." } }
```
Kode: `VALIDATION_ERROR` (422), `RATE_LIMITED` (429), `MODEL_NOT_READY` (503), `INTERNAL_ERROR` (500). Pesan dalam Bahasa Indonesia.

### 1. `GET /health`
```json
{ "status": "ok", "models_loaded": true, "model_version": "2026-12-01", "llm_configured": true }
```
Dipakai juga untuk *warm-up* dari Landing Page.

### 2. `POST /api/v1/analyze`
- **Request:** `AnalysisInput`
- **Response 200:**
```json
{
  "persona_id": 1,
  "persona_name": "Late-Night Doomscroller",
  "persona_summary": "Kebiasaan scrolling larut malam mengurangi durasi tidur dan meningkatkan kelelahan mental.",
  "wellbeing_score": 44.5,
  "risk_level": "High",
  "radar_metrics": {
    "sleep_health": 63,
    "screen_control": 21,
    "focus_stability": 25,
    "mental_calm": 42
  },
  "top_triggers": [
    "Sering scrolling larut malam",
    "Jam tidur di bawah rekomendasi 7 jam",
    "Durasi layar harian sangat tinggi"
  ],
  "show_professional_help": false,
  "disclaimer": "Hasil ini adalah refleksi diri, bukan diagnosis medis."
}
```
> `persona_id` adalah indeks cluster internal; **UI memakai `persona_name`**. Nilai radar di contoh hanya ilustrasi sesuai rumus Bagian 3.5.

### 3. `POST /api/v1/simulate`
Hanya inferensi ML (tanpa LLM), target $< 100$ ms. Frontend mengirim **input asli** dan **input hasil modifikasi slider**.
- **Request:**
```json
{
  "baseline": { "...AnalysisInput..." },
  "modified": { "...AnalysisInput..." }
}
```
- **Response 200:**
```json
{
  "baseline": { "wellbeing_score": 44.5, "risk_level": "High", "persona_name": "Late-Night Doomscroller" },
  "modified": {
    "wellbeing_score": 58.2,
    "risk_level": "Moderate",
    "persona_name": "Notification Chaser",
    "radar_metrics": { "sleep_health": 100, "screen_control": 38, "focus_stability": 30, "mental_calm": 55 }
  },
  "delta_score": 13.7,
  "risk_changed": true
}
```

### 4. `POST /api/v1/generate-plan`
Memanggil Gemini (atau fallback). Idealnya dipanggil sekali per assessment.
- **Request:**
```json
{
  "input": { "...AnalysisInput..." },
  "analysis": {
    "persona_name": "Late-Night Doomscroller",
    "wellbeing_score": 44.5,
    "risk_level": "High",
    "top_triggers": ["Sering scrolling larut malam", "Jam tidur di bawah rekomendasi 7 jam"]
  }
}
```
- **Response 200:**
```json
{
  "source": "gemini",
  "plan": [
    {
      "day": 1,
      "title": "Jam Malam Layar 30 Menit",
      "description": "Mulai dengan menjauhkan ponsel 30 menit sebelum tidur agar otak punya waktu bersiap istirahat.",
      "offline_alternative": "Baca buku fisik atau tulis 3 hal yang disyukuri hari ini.",
      "estimated_minutes": 30
    }
  ]
}
```
`plan` berisi tepat 7 objek (`day` 1--7). `source` bernilai `"gemini"` atau `"fallback"`; UI menampilkan lencana sesuai nilainya. Saat Gemini gagal, endpoint **tetap mengembalikan HTTP 200** dengan `source: "fallback"` (bukan error).

---

## 6. Dampak & Bukti (untuk penilaian juri & video demo)

1. **Statistik bersumber:** kumpulkan 2--3 data valid (mis. WHO tentang kesehatan mental remaja, laporan DataReportal/APJII tentang durasi internet di Indonesia, studi tentang tidur & penggunaan layar). Catat sumber, tahun, dan tautan di `apps/web/src/data/sources.ts`. **Verifikasi angka langsung dari sumber** sebelum dipakai.
2. **Uji pengguna (minimal 8--10 orang, target pelajar/mahasiswa):** tiap anggota menguji 3--4 teman/responden pada alur Assessment $\rightarrow$ Dashboard $\rightarrow$ Coach, lalu mengisi kuesioner **SUS** (10 pertanyaan) + 2 pertanyaan terbuka. Rekap di `docs/user_testing.md`: skor SUS rata-rata, 2--3 kutipan, dan perbaikan yang dilakukan karena masukan mereka.
3. **Model Card (`docs/model_card.md`):** sumber dataset (asli vs hibrida/sintetis), asal label & mitigasi *data leakage*, tabel centroid persona (skala asli), metrik ($R^2$, MAE, silhouette, perbandingan baseline), feature importance, dan batasan (bukan diagnosis, sampel dataset terbatas, bias budaya/usia).
4. **Dampak SDG 3:** jelaskan alur "kesadaran $\rightarrow$ pola $\rightarrow$ aksi $\rightarrow$ kebiasaan" dan bagaimana aplikasi mendorong tidur cukup serta pengurangan stres digital.

---

## 7. Roadmap Step-by-Step Tim 3 Orang (24 Nov -- 18 Des 2026)

### Pembagian Peran
- **Anggota 1 (A1) — AI/ML & Backend Lead:** `ml/`, `apps/api/`, `docs/model_card.md`, deploy Render/HF Spaces.
- **Anggota 2 (A2) — Frontend UI/UX & Experience:** Design system, Layout, Landing, Assessment, Focus Timer, Export Kartu, Video Demo.
- **Anggota 3 (A3) — Database, Auth & Core Integration:** `supabase/`, `lib/` (Auth, Storage Guest/DB, API Client), Dashboard, What-If Simulator, Coach, Settings, User Testing, Deploy Vercel.

### Alur Pengerjaan Step-by-Step

| Step & Jadwal | Anggota 1 (AI / Backend) | Anggota 2 (Frontend UI/UX) | Anggota 3 (DB & Integration) | Sync Point (Target Gabung) |
| :--- | :--- | :--- | :--- | :--- |
| **Step 0: Kick-off & Fondasi**<br>*(24 Nov — 1 hari)* | Buat repo monorepo, `.gitignore`, `.env.example`, unduh 2 dataset Kaggle ke `ml/dataset/`. | Inisialisasi Next.js + Tailwind (`apps/web`) + font & token warna "Deep Calm & Clarity". | Buat proyek Supabase + Gemini API Key, tulis `apps/web/src/lib/types.ts` & `mockApi.ts` sesuai Bagian 5. | **Sync 0 (24 Nov malam):** Semua `git pull main`; A2 & A3 sudah bisa kerja paralel pakai mock tanpa menunggu API. |
| **Step 1: Pondasi Paralel**<br>*(25 -- 28 Nov — 4 hari)* | Audit dataset $\rightarrow$ isi `ml/column_mapping.md`; tulis `ml/train_model.py` + `notebook.ipynb`; ekspor 6 artefak + lolos sanity check. | Bangun Layout (Navbar, Footer + disclaimer, Dark Mode toggle), komponen UI dasar (Button, Card, RiskBadge ikon+teks), Landing Page + `data/sources.ts` + warm-up `/health`. | Jalankan `supabase/schema.sql` (uji idempoten + RLS), bangun `/auth` (Login/Register + Guest mode), `lib/storage.ts` (Supabase & localStorage seragam), `lib/date.ts` (lokal), `lib/api.ts`. | **Sync 1 (28 Nov malam):** Merge PR ke `main`. Model ML siap, Landing & Auth/Storage jalan. |
| **Step 2: Fitur Inti MVP**<br>*(29 Nov -- 3 Des — 5 hari)* | Bangun FastAPI (`ml_service.py`, `llm_service.py` + Gemini, `fallback_plans.py`, rate limit `X-Forwarded-For`, cache), `pytest`, dan `Dockerfile`. | Bangun `/assessment` 4 langkah + 3 preset **"Isi Data Demo"** + validasi `social <= daily`, serta komponen Score Gauge & Kartu Bantuan Profesional. | Bangun `/dashboard` (Kartu Persona, Gauge, Radar Chart, Top Triggers, Line Chart) dan `/coach` (7-day plan, lencana `source`, check-in tanggal lokal, streak). | **Sync 2 (3 Des malam):** Matikan mode mock (`USE_MOCK_API=false`), uji alur penuh lokal: Assessment $\rightarrow$ API $\rightarrow$ DB $\rightarrow$ Dashboard $\rightarrow$ Coach. |
| **Step 3: Deploy Staging & Privasi**<br>*(4 -- 7 Des — 4 hari)* | Deploy Backend ke Render / HF Spaces (`--workers 1`), uji cold start, CORS Vercel, & `X-Forwarded-For`. | Audit responsivitas 360px & 1280px untuk Landing & Assessment, rapikan micro-interactions & loading/empty/error states. | Bangun `/settings` (toggle Dark Mode, info Guest, tombol **"Hapus semua data saya"**), konfigurasi env produksi & deploy Staging Frontend ke Vercel. | **Sync 3 (7 Des malam):** Link staging publik hidup dan bisa diuji lewat HP masing-masing. |
| **Step 4: Fitur Nilai Plus & Model Card**<br>*(8 -- 12 Des — 5 hari)* | Tulis `docs/model_card.md` lengkap (centroid asli, metrik `metrics.json`, batasan), uji edge-case & fallback Gemini mati. | Bangun `/focus` (Pomodoro 25/5, 20-20-20, Web Audio ambient default mati) & fitur **Export Kartu Persona**. | Bangun **What-If Simulator** di `/dashboard` (slider auto-clamping `social <= daily` + debounce 250 ms $\rightarrow$ `/simulate`) + audit aksesibilitas. | **Sync 4 (12 Des malam — Feature Freeze):** Seluruh fitur MVP + Nilai Plus selesai & ter-deploy. |
| **Step 5: User Testing & Perbaikan**<br>*(13 -- 15 Des — 3 hari)* | Ikut rekrut 3 penguji, perbaiki bug API/ML/prompt jika ada masukan kualitas rencana detoks. | Ikut rekrut 3 penguji, perbaiki kendala UI/UX/kontras dari hasil tes pengguna. | Ikut rekrut 3--4 penguji, kompilasi skor SUS & kutipan ke `docs/user_testing.md`, uji RLS lintas user A vs B. | **Sync 5 (15 Des malam):** Semua bug hasil uji pengguna beres, skor SUS terdokumentasi. |
| **Step 6: Finalisasi, Video & Submit**<br>*(16 -- 18 Des — 3 hari)* | Tulis bagian Arsitektur & Metodologi ML di `README.md`, verifikasi artefak `.joblib` & tidak ada kunci rahasia di git history. | Rekam & edit **Video Demo** (unggah Google Drive, akses *viewer* aktif) sesuai alur juri. | Final E2E test (termasuk 3 preset demo $< 30$ detik, Gemini gagal, cold start), lengkapi `README.md`, cek seluruh checklist Bagian 9. | **Target Submit: 17 Des malam** (buffer 24 jam sebelum 18 Des 23.59 WIB) + **Latihan Q&A Tim 30 menit**. |

---

## 8. Panduan Prompt Vibe Coding Step-by-Step (Per Anggota)

Pastikan `AGENTS.md` dan `rancangan.md` ada di *root folder*, dan setiap anggota sudah `git pull origin main` serta membuat branch sesuai perannya.

### Step 0 — Setup Awal Bersama (24 Nov)

- **Prompt 0A `[Anggota 1 — Setup Repo]`:**
  > "Baca `AGENTS.md` dan `rancangan.md`. Inisialisasi struktur folder monorepo (`ml/`, `apps/api/`, `apps/web/`, `supabase/`, `docs/`). Buat `.gitignore` (abaikan `.env`, `node_modules`, `.venv`, dan file CSV besar di `ml/dataset/`, tetapi JANGAN abaikan `apps/api/app/models/*.joblib`) serta `.env.example` untuk seluruh variabel frontend & backend."

- **Prompt 0B `[Anggota 2 — Setup Next.js & Design System]`:**
  > "Baca `AGENTS.md` Bagian 4--5. Di `apps/web`, inisialisasi Next.js (App Router, TypeScript strict, Tailwind CSS) dengan `lucide-react` dan `recharts`. Terapkan design system 'Deep Calm & Clarity' (token warna, font `Plus Jakarta Sans` & `Inter` via `next/font`, dan dukungan Dark Mode class-based). Pastikan `npm run build` bersih."

- **Prompt 0C `[Anggota 3 — Kontrak Tipe & Mock API]`:**
  > "Baca `rancangan.md` Bagian 4--5. Buat `apps/web/src/lib/types.ts` yang mendefinisikan semua tipe TypeScript (`AnalysisInput`, `AnalysisResult`, `SimulateResponse`, `DetoxPlanResponse`, `DailyLog`, `UserMode`) persis sesuai kontrak API & DB. Buat juga `apps/web/src/lib/mockApi.ts` berisi respons mock realistis untuk 3 preset demo agar frontend bisa dikembangkan paralel sebelum backend siap."

---

### Step 1 — Pondasi Paralel (25 -- 28 Nov)

- **Prompt 1A `[Anggota 1 — Tahap 1.1: Audit & Pemetaan Dataset]`:**
  > "Saya Anggota 1. Baca `AGENTS.md` dan `rancangan.md` Bagian 3.1--3.3. Audit dataset Kaggle di `ml/dataset/` (jumlah baris, distribusi, nilai hilang, indikasi data sintetis). Jangan menggabungkan 2 dataset secara horizontal; pilih 1 dataset utama dan isi `ml/column_mapping.md` (asli / proksi / sintesis berkorelasi). Rekomendasikan Strategi A (bebas data leakage) atau Strategi B beserta alasannya. Jangan menulis kode training dulu."

- **Prompt 1B `[Anggota 1 — Tahap 1.2: Training Model ML]`:**
  > "Saya Anggota 1. Sesuai `ml/column_mapping.md` dan `rancangan.md` Bagian 3.4, buat `ml/requirements.txt` (pin versi `scikit-learn`, `numpy`, `joblib`, `pandas`) dan `ml/train_model.py`: (1) `cluster_scaler.joblib` + `kmeans_persona.joblib` pada **7 fitur numerik saja** dengan mapping persona berbasis **centroid z-score** ke `persona_map.json`, (2) `rf_preprocessor.joblib` + `rf_wellbeing.joblib` (`min_samples_leaf=5`) pada **8 fitur** dengan evaluasi ($R^2$, MAE, 5-fold CV, baseline `LinearRegression`, permutation importance) ke `metrics.json`, (3) sanity check monotonisitas dan 3 preset demo. Ekspor 6 artefak ke `apps/api/app/models/`. Buat juga `ml/notebook.ipynb`."

- **Prompt 1C `[Anggota 2 — Layout & Landing Page]`:**
  > "Saya Anggota 2. Hanya edit folder milik Anggota 2 (`AGENTS.md` Bagian 2). Bangun komponen layout (Navbar responsif, toggle Mode Malam, Footer dengan disclaimer), komponen UI reusable (`RiskBadge` dengan ikon + teks, `DisclaimerBanner`, `ProfessionalHelpCard`), dan `apps/web/src/data/sources.ts` + `demoPresets.ts`. Bangun Landing Page (`/`) dengan tema 'Deep Calm & Clarity', bagian 'Mengapa ini penting' bersumber, CTA 'Coba Demo', dan warm-up ping `GET /health`."

- **Prompt 1D `[Anggota 3 — Database, Auth & Storage Layer]`:**
  > "Saya Anggota 3. Hanya edit `supabase/` dan folder milik Anggota 3 (`AGENTS.md` Bagian 2). Buat `supabase/schema.sql` persis seperti `rancangan.md` Bagian 4 (idempoten, constraint `social_media_hours <= daily_screen_time_hours`, trigger, RLS lengkap). Buat `apps/web/src/lib/supabase.ts`, `date.ts` (tanggal lokal `YYYY-MM-DD`), `storage.ts` (antarmuka seragam untuk Supabase & Guest `localStorage`), `api.ts` (mendukung `NEXT_PUBLIC_USE_MOCK_API`), dan halaman `/auth` (Login, Register, tombol lanjut sebagai Guest)."

---

### Step 2 — Fitur Inti MVP (29 Nov -- 3 Des)

- **Prompt 2A `[Anggota 1 — Backend FastAPI & Gemini]`:**
  > "Saya Anggota 1. Berdasarkan `rancangan.md` Bagian 5, bangun backend FastAPI di `apps/api` dengan versi paket ML identik `ml/requirements.txt`, `Dockerfile`, dan `.python-version`: `ml_service.py` (load 6 artefak via lifespan; skor, risk level + override, radar Bagian 3.5, top triggers Bagian 3.6), `llm_service.py` (Gemini structured JSON, model dari env, validasi Pydantic 7 hari, retry 1x, cache), `fallback_plans.py` (4 rencana per persona), rate limiter dengan `X-Forwarded-For`, format error standar, CORS dari env. Endpoint: `/health`, `/api/v1/analyze`, `/api/v1/simulate`, `/api/v1/generate-plan`. Tambahkan `pytest` (schema, ml_service, monotonisitas, 3 preset demo, fallback) dan verifikasi via `curl`."

- **Prompt 2B `[Anggota 2 — Multi-Step Assessment + Data Demo]`:**
  > "Saya Anggota 2. Bangun `/assessment` multi-step (4 langkah sesuai `rancangan.md` Bagian 2.A.2) menggunakan tipe dari `lib/types.ts` dan penyimpanan dari `lib/storage.ts`. Sertakan 3 preset tombol 'Isi Data Demo' di atas form, validasi sisi client (`social_media_hours <= daily_screen_time_hours`), loading/error/retry state, submit ke `api.analyze()`, simpan hasil, lalu arahkan ke `/dashboard`. Bangun juga komponen reusable `ScoreGauge`."

- **Prompt 2C `[Anggota 3 — Dashboard & AI Detox Coach]`:**
  > "Saya Anggota 3. Bangun `/dashboard` (Kartu Persona, `ScoreGauge`, Radar Chart Recharts, Top Triggers, disclaimer, `ProfessionalHelpCard` bila `show_professional_help`, dan Line Chart progres dari `daily_logs`). Bangun `/coach`: panggil `api.generatePlan()` sekali per assessment, tampilkan lencana `source` ('Dibuat oleh AI' vs 'Rencana standar'), checklist 7 hari, form check-in harian memakai tanggal lokal `lib/date.ts`, dan kalkulasi streak dengan pesan suportif bila putus."

---

### Step 3 — Deploy Staging & Privasi (4 -- 7 Des)

- **Prompt 3A `[Anggota 1 — Persiapan Deploy API]`:**
  > "Saya Anggota 1. Verifikasi `apps/api/Dockerfile` menjalankan `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1`. Uji build Docker lokal, uji header `X-Forwarded-For` pada rate limiter, dan siapkan panduan env untuk Render / Hugging Face Spaces (`GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ORIGINS`)."

- **Prompt 3B `[Anggota 3 — Halaman Settings & Integrasi Produksi]`:**
  > "Saya Anggota 3. Bangun `/settings` dengan toggle Mode Malam, banner info penyimpanan lokal bila Mode Guest, dan tombol 'Hapus semua data saya' beserta modal konfirmasi (hapus baris `assessments`, `detox_plans`, `daily_logs` & reset streak di Supabase, atau bersihkan `localStorage` di Guest). Pastikan integrasi dengan URL backend staging berjalan tanpa error CORS."

---

### Step 4 — Fitur Nilai Plus & Model Card (8 -- 12 Des)

- **Prompt 4A `[Anggota 1 — Model Card]`:**
  > "Saya Anggota 1. Tulis `docs/model_card.md` berdasarkan hasil nyata di `apps/api/app/models/metrics.json`, `persona_map.json`, dan `ml/column_mapping.md`. Cantumkan sumber dataset secara jujur, strategi label & mitigasi data leakage, tabel centroid skala asli 4 persona, metrik evaluasi ($R^2$, MAE, 5-fold CV, perbandingan baseline Linear Regression, silhouette, feature importance), rumus radar/risk, serta batasan model."

- **Prompt 4B `[Anggota 2 — Focus Timer & Export Kartu Persona]`:**
  > "Saya Anggota 2. Bangun `/focus` (Pomodoro 25/5, pengingat 20-20-20, ambient sound ringan via Web Audio API dengan status default mati). Tambahkan juga komponen Export Kartu Persona (unduh gambar / Print PDF rapi) yang bisa dipasang di `/dashboard`."

- **Prompt 4C `[Anggota 3 — What-If Simulator]`:**
  > "Saya Anggota 3. Tambahkan modul **What-If Simulator** di `/dashboard`: slider untuk screen time, sosial media, jam tidur, late-night scrolling, dan notifikasi. Wajib terapkan **auto-clamping** (`social <= daily`) agar tidak memicu 422, debounce 250 ms ke `api.simulate()`, lalu tampilkan skor baru, `delta_score`, dan perubahan `risk_level` / persona secara real-time."

---

### Step 5 & 6 — Pengujian, Dokumentasi & Finalisasi (13 -- 18 Des)

- **Prompt 5 `[Anggota 3 + Tim — Rekap User Testing]`:**
  > "Susun `docs/user_testing.md` dari hasil uji 8--10 responden (hitung skor SUS rata-rata dengan rumus standar SUS, rangkum 2--3 kutipan asli responden, serta daftar perbaikan nyata yang telah kami terapkan ke kode)."

- **Prompt 6 `[Bersama — Audit Akhir & README Juri]`:**
  > "Lakukan audit akhir seluruh repo: (1) `npm run build`, `npm run lint`, dan `pytest` hijau, (2) responsif 360px & kontras aksesibilitas aman, (3) skenario Gemini gagal tetap mengembalikan fallback HTTP 200, (4) tidak ada kunci rahasia di repo. Tulis `README.md` komprehensif untuk juri: latar belakang masalah, arsitektur (diagram Mermaid), cara instalasi lokal, metodologi ML jujur merujuk `docs/model_card.md`, hasil SUS merujuk `docs/user_testing.md`, disclaimer etika, serta panduan akun/demo $< 30$ detik."

---

## 9. Checklist Kelengkapan Pengumpulan (Rulebook)

**Pengumpulan**
- [ ] **Tautan Web Hosting** publik dan lancar (Vercel + Render/HF Spaces dengan `--workers 1`); sudah diuji dari jaringan/perangkat lain, termasuk saat *cold start*.
- [ ] **Tautan GitHub Monorepo** publik, rapi: `apps/web`, `apps/api`, `ml`, `supabase`, `docs`, `README.md`, `.env.example` (tanpa `.env` atau kunci terunggah; artefak `.joblib` terunggah; cek riwayat commit).
- [ ] **Video Demo (Google Drive)** akses *viewer* aktif; alur: Masalah $\rightarrow$ Demo Assessment & AI $\rightarrow$ Dashboard & Simulator $\rightarrow$ AI Detox Coach $\rightarrow$ Hasil uji pengguna $\rightarrow$ Dampak SDG 3.
- [ ] **Verifikasi Pemahaman Seluruh Tim (3 Orang):** meskipun tugas dibagi, **setiap anggota** sudah latihan Q&A dan mampu menjelaskan K-Means (7 fitur numerik, centroid z-score, pemilihan $k$), Random Forest (label, pencegahan *data leakage*, metrik, batasan), radar/risk rules, RLS Supabase, dan alur data end-to-end.

**Kualitas & Etika**
- [ ] Disclaimer "bukan diagnosis" tampil di hasil, dashboard, footer.
- [ ] Kartu bantuan profesional muncul untuk Severe / stres sangat tinggi.
- [ ] Mode Guest tidak menyimpan data di server dan menampilkan info penyimpanan lokal.
- [ ] Policy RLS diuji (user A tidak bisa membaca data user B) dan `schema.sql` lulus dijalankan ulang (idempoten).
- [ ] Statistik di UI memiliki sumber terverifikasi; metrik model berasal dari `metrics.json` asli.
- [ ] Status risiko tidak hanya mengandalkan warna (ikon + teks).
- [ ] Rate limit (`X-Forwarded-For`), auto-clamping slider simulator, check-in tanggal lokal, dan fallback Gemini diuji; 3 preset demo selesai $< 30$ detik.