-- =====================================================
-- CARDIAEDGE POSTGRESQL INITIALIZATION SCRIPT (Docker)
-- Idempoten; dijalankan otomatis saat volume pertama dibuat
-- =====================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON public.users (lower(email));

-- 2. SCANS (hanya angka biometrik & hasil AI — TANPA video/gambar wajah)
CREATE TABLE IF NOT EXISTS public.scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  scan_mode TEXT NOT NULL DEFAULT 'camera' CHECK (scan_mode IN ('camera', 'demo')),
  heart_rate_bpm NUMERIC NOT NULL CHECK (heart_rate_bpm BETWEEN 40 AND 180),
  rmssd_ms NUMERIC NOT NULL CHECK (rmssd_ms BETWEEN 5 AND 150),
  sdnn_ms NUMERIC NOT NULL CHECK (sdnn_ms BETWEEN 8 AND 180),
  pnn50_pct NUMERIC NOT NULL CHECK (pnn50_pct BETWEEN 0 AND 80),
  lf_hf_ratio NUMERIC NOT NULL CHECK (lf_hf_ratio BETWEEN 0.2 AND 8.0),
  signal_quality INT NOT NULL CHECK (signal_quality BETWEEN 0 AND 100),
  irregular_rhythm_flag BOOLEAN NOT NULL DEFAULT FALSE,
  sleep_hours NUMERIC NOT NULL CHECK (sleep_hours BETWEEN 2 AND 12),
  caffeine_cups INT NOT NULL CHECK (caffeine_cups BETWEEN 0 AND 8),
  activity_context TEXT NOT NULL
    CHECK (activity_context IN ('Istirahat', 'Kerja/Belajar', 'Setelah Kafein', 'Kurang Tidur', 'Pasca Olahraga')),
  profile_id INT NOT NULL,
  profile_name TEXT NOT NULL,
  profile_summary TEXT NOT NULL,
  stress_score NUMERIC NOT NULL CHECK (stress_score BETWEEN 0 AND 100),
  sympathetic_pct INT NOT NULL CHECK (sympathetic_pct BETWEEN 0 AND 100),
  parasympathetic_pct INT NOT NULL CHECK (parasympathetic_pct BETWEEN 0 AND 100),
  risk_level TEXT NOT NULL CHECK (risk_level IN ('Low', 'Moderate', 'High', 'Severe')),
  radar_metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  top_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
  show_professional_help BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_scans_user_created
  ON public.scans (user_id, created_at DESC);

-- 3. RECOVERY_PLANS (1 immediate_action + 7 baris harian per scan)
CREATE TABLE IF NOT EXISTS public.recovery_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  scan_id UUID NOT NULL REFERENCES public.scans(id) ON DELETE CASCADE,
  immediate_action JSONB NOT NULL DEFAULT '{}'::jsonb,
  day_number INT NOT NULL CHECK (day_number BETWEEN 1 AND 7),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  breathing_technique TEXT NOT NULL,
  estimated_minutes INT NOT NULL DEFAULT 10 CHECK (estimated_minutes BETWEEN 1 AND 60),
  source TEXT NOT NULL DEFAULT 'gemini' CHECK (source IN ('gemini', 'fallback')),
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (scan_id, day_number)
);

-- 4. DAILY_LOGS (tanggal LOKAL YYYY-MM-DD)
CREATE TABLE IF NOT EXISTS public.daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  morning_bpm NUMERIC CHECK (morning_bpm IS NULL OR (morning_bpm BETWEEN 40 AND 180)),
  morning_rmssd NUMERIC CHECK (morning_rmssd IS NULL OR (morning_rmssd BETWEEN 5 AND 150)),
  mood_score INT CHECK (mood_score BETWEEN 1 AND 5),
  sleep_hours NUMERIC CHECK (sleep_hours IS NULL OR (sleep_hours BETWEEN 2 AND 12)),
  notes TEXT CHECK (notes IS NULL OR char_length(notes) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, log_date)
);

-- 5. USER_PROFILES (Onboarding satu kali pasca-register untuk kalibrasi scan)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  age_group TEXT NOT NULL CHECK (age_group IN ('18-24', '25-34', '35-44', '45+')),
  baseline_sleep_hours NUMERIC NOT NULL CHECK (baseline_sleep_hours BETWEEN 2 AND 12),
  baseline_caffeine_cups INT NOT NULL CHECK (baseline_caffeine_cups BETWEEN 0 AND 8),
  default_activity_context TEXT NOT NULL
    CHECK (default_activity_context IN ('Istirahat', 'Kerja/Belajar', 'Setelah Kafein', 'Kurang Tidur', 'Pasca Olahraga')),
  exercise_frequency TEXT NOT NULL CHECK (exercise_frequency IN ('Jarang', '1-2x/minggu', '3-4x/minggu', '5+x/minggu')),
  primary_goal TEXT NOT NULL CHECK (primary_goal IN ('Kelola Stres', 'Perbaiki Tidur', 'Fokus Kerja/Kuliah', 'Kebugaran Jantung')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
