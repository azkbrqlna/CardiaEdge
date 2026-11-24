// =====================================================
// KONTRAK TIPE DATA DETOXNET (Frontend & API Sync)
// Sesuai rancangan.md Bagian 4 & 5
// =====================================================

export type PrimaryPlatform = 'TikTok' | 'Instagram' | 'YouTube' | 'X/Twitter' | 'Gaming';

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Severe';

export interface AnalysisInput {
  daily_screen_time_hours: number;
  social_media_hours: number;
  sleep_hours: number;
  late_night_scrolling: number; // 0 - 5
  fomo_score: number; // 1 - 10
  stress_level: number; // 1 - 10
  notifications_per_day: number; // 10 - 300
  primary_platform: PrimaryPlatform;
}

export interface RadarMetrics {
  sleep_health: number; // 0 - 100
  screen_control: number; // 0 - 100
  focus_stability: number; // 0 - 100
  mental_calm: number; // 0 - 100
}

export interface AnalysisResult {
  persona_id: number;
  persona_name: string;
  persona_summary: string;
  wellbeing_score: number; // 0 - 100
  risk_level: RiskLevel;
  radar_metrics: RadarMetrics;
  top_triggers: string[];
  show_professional_help: boolean;
  disclaimer: string;
  created_at?: string;
}

export interface BaselineModifiedSummary {
  wellbeing_score: number;
  risk_level: RiskLevel;
  persona_name: string;
  radar_metrics?: RadarMetrics;
}

export interface SimulateRequest {
  baseline: AnalysisInput;
  modified: AnalysisInput;
}

export interface SimulateResponse {
  baseline: BaselineModifiedSummary;
  modified: BaselineModifiedSummary;
  delta_score: number;
  risk_changed: boolean;
}

export interface DetoxMission {
  day: number; // 1 - 7
  title: string;
  description: string;
  offline_alternative: string;
  estimated_minutes: number;
  is_completed?: boolean;
  completed_at?: string | null;
}

export interface DetoxPlanResponse {
  source: 'gemini' | 'fallback';
  plan: DetoxMission[];
  assessment_id?: string;
}

export interface DailyLogEntry {
  log_date: string; // YYYY-MM-DD (tanggal lokal perangkat)
  actual_screen_time_hours: number;
  mood_score?: number; // 1 - 5
  notes?: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  current_streak: number;
  longest_streak: number;
  created_at: string;
}

export type UserMode = 'guest' | 'authenticated';

/** Profil pemilik sesi dari `/api/auth/me` (tanpa data sensitif). */
export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}

export interface HealthCheckResponse {
  status: string;
  models_loaded: boolean;
  model_version: string;
  llm_configured: boolean;
}
