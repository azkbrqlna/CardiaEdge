-- =====================================================
-- DETOXNET POSTGRESQL INITIALIZATION SCRIPT (Docker)
-- Dijalankan otomatis saat container database pertama kali booting
-- =====================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS & PROFILES (Pengganti Supabase Auth di Docker Lokal)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Email unik tanpa memandang huruf besar/kecil (sesuai rancangan.md §6)
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON public.users (lower(email));

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES public.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Trigger pembuatan profil otomatis saat user mendaftar
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, new.full_name)
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_user_created ON public.users;
CREATE TRIGGER on_user_created
  AFTER INSERT ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

-- 2. ASSESSMENTS (Input Kebiasaan + Hasil AI)
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  daily_screen_time_hours NUMERIC NOT NULL CHECK (daily_screen_time_hours BETWEEN 0 AND 18),
  social_media_hours NUMERIC NOT NULL CHECK (social_media_hours BETWEEN 0 AND 16),
  sleep_hours NUMERIC NOT NULL CHECK (sleep_hours BETWEEN 2 AND 12),
  late_night_scrolling INT NOT NULL CHECK (late_night_scrolling BETWEEN 0 AND 5),
  fomo_score INT NOT NULL CHECK (fomo_score BETWEEN 1 AND 10),
  stress_level INT NOT NULL CHECK (stress_level BETWEEN 1 AND 10),
  notifications_per_day INT NOT NULL CHECK (notifications_per_day BETWEEN 10 AND 300),
  primary_platform TEXT NOT NULL CHECK (primary_platform IN ('TikTok','Instagram','YouTube','X/Twitter','Gaming')),
  CHECK (social_media_hours <= daily_screen_time_hours),
  persona_id INT NOT NULL,
  persona_name TEXT NOT NULL,
  persona_summary TEXT NOT NULL,
  wellbeing_score NUMERIC NOT NULL CHECK (wellbeing_score BETWEEN 0 AND 100),
  risk_level TEXT NOT NULL CHECK (risk_level IN ('Low','Moderate','High','Severe')),
  radar_metrics JSONB NOT NULL DEFAULT '{}'::JSONB,
  top_triggers JSONB NOT NULL DEFAULT '[]'::JSONB,
  show_professional_help BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_assessments_user_created
  ON public.assessments (user_id, created_at DESC);

-- 3. DETOX_PLANS (7 Baris Misi per Assessment)
CREATE TABLE IF NOT EXISTS public.detox_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  assessment_id UUID REFERENCES public.assessments(id) ON DELETE CASCADE NOT NULL,
  day_number INT NOT NULL CHECK (day_number BETWEEN 1 AND 7),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  offline_alternative TEXT NOT NULL,
  estimated_minutes INT NOT NULL DEFAULT 15 CHECK (estimated_minutes BETWEEN 1 AND 120),
  source TEXT NOT NULL DEFAULT 'gemini' CHECK (source IN ('gemini','fallback')),
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (assessment_id, day_number)
);

-- 4. DAILY_LOGS (Check-in Harian dengan Tanggal Lokal)
CREATE TABLE IF NOT EXISTS public.daily_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  log_date DATE NOT NULL,
  actual_screen_time_hours NUMERIC NOT NULL CHECK (actual_screen_time_hours BETWEEN 0 AND 24),
  mood_score INT CHECK (mood_score BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (user_id, log_date)
);
