// =====================================================
// KONTRAK TIPE DATA CARDIAEDGE (Frontend & API Sync)
// Sesuai rancangan.md §7.4
// =====================================================

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Severe';

export type ActivityContext =
  | 'Istirahat'
  | 'Kerja/Belajar'
  | 'Setelah Kafein'
  | 'Kurang Tidur'
  | 'Pasca Olahraga';

export type ScanMode = 'camera' | 'demo';

export type UserMode = 'user';

export interface ScanMetricsInput {
  heart_rate_bpm: number;
  rmssd_ms: number;
  sdnn_ms: number;
  pnn50_pct: number;
  lf_hf_ratio: number;
  signal_quality: number;
  irregular_rhythm_flag: boolean;
  sleep_hours: number;
  caffeine_cups: number;
  activity_context: ActivityContext;
}

export interface AutonomicRadar {
  vagal_tone: number;
  autonomic_balance: number;
  cardiac_calm: number;
  recovery_readiness: number;
}

export interface AnalysisResult {
  profile_id: number;
  profile_name: string;
  profile_summary: string;
  stress_score: number;
  sympathetic_pct: number;
  parasympathetic_pct: number;
  risk_level: RiskLevel;
  radar_metrics: AutonomicRadar;
  top_triggers: string[];
  show_professional_help: boolean;
  disclaimer: string;
}

export interface SimulateRequest {
  baseline: ScanMetricsInput;
  modified: ScanMetricsInput;
}

export interface SimulateResponse {
  baseline: {
    stress_score: number;
    risk_level: RiskLevel;
    profile_name: string;
    sympathetic_pct: number;
  };
  modified: {
    stress_score: number;
    risk_level: RiskLevel;
    profile_name: string;
    sympathetic_pct: number;
    radar_metrics: AutonomicRadar;
  };
  delta_score: number;
  risk_changed: boolean;
}

export interface ImmediateAction {
  title: string;
  technique: string;
  duration_minutes: number;
  steps: string[];
  rationale: string;
}

export interface PlanDay {
  day: number;
  title: string;
  description: string;
  breathing_technique: string;
  estimated_minutes: number;
}

export interface RecoveryPlanResponse {
  source: 'gemini' | 'fallback';
  immediate_action: ImmediateAction;
  plan: PlanDay[];
}

export interface StoredScan {
  id: string;
  created_at: string;
  scan_mode: ScanMode;
  input: ScanMetricsInput;
  result: AnalysisResult;
}

export interface StoredPlanDay extends PlanDay {
  id: string;
  is_completed: boolean;
  completed_at: string | null;
}

export interface StoredPlan {
  scan_id: string;
  source: 'gemini' | 'fallback';
  created_at?: string;
  immediate_action: ImmediateAction;
  days: StoredPlanDay[];
}

export interface DailyLog {
  log_date: string; // YYYY-MM-DD lokal perangkat
  morning_bpm: number | null;
  morning_rmssd: number | null;
  mood_score: number | null;
  sleep_hours: number | null;
  notes: string | null;
}

export type AgeGroup = '18-24' | '25-34' | '35-44' | '45+';

export type ExerciseFrequency = 'Jarang' | '1-2x/minggu' | '3-4x/minggu' | '5+x/minggu';

export type PrimaryGoal =
  | 'Kelola Stres'
  | 'Perbaiki Tidur'
  | 'Fokus Kerja/Kuliah'
  | 'Kebugaran Jantung';

export interface UserBaselineProfile {
  age_group: AgeGroup;
  baseline_sleep_hours: number;
  baseline_caffeine_cups: number;
  default_activity_context: ActivityContext;
  exercise_frequency: ExerciseFrequency;
  primary_goal: PrimaryGoal;
}

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  onboarding_completed?: boolean;
  profile?: UserBaselineProfile | null;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

export type ApiErrorBody = ApiError;

export interface HealthCheckResponse {
  status: string;
  models_loaded: boolean;
  model_version: string;
  llm_configured: boolean;
}
