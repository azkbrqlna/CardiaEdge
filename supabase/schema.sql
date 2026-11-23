-- =====================================================
-- DETOXNET DATABASE SCHEMA (PostgreSQL / Supabase)
-- Techcomfest 2027: Champions of the Deep
-- Skrip bersifat IDEMPOTEN (Aman dijalankan berulang)
-- =====================================================

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- Trigger pembuatan profil otomatis saat registrasi Supabase Auth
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
-- 2. ASSESSMENTS (Input Kebiasaan + Hasil Inferensi AI)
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
-- 3. DETOX_PLANS (7 Baris Misi per Assessment)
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
-- 4. DAILY_LOGS (Check-in Harian Berbasis Tanggal Lokal)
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
-- ROW LEVEL SECURITY (RLS) - Idempoten di Semua Tabel
-- =====================================================
alter table public.profiles    enable row level security;
alter table public.assessments enable row level security;
alter table public.detox_plans enable row level security;
alter table public.daily_logs  enable row level security;

-- profiles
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

-- detox_plans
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
