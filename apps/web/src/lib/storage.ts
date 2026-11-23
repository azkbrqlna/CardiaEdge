import {
  AnalysisInput,
  AnalysisResult,
  DetoxPlanResponse,
  DailyLogEntry,
  UserProfile,
  UserMode,
} from './types';
import { supabase, isSupabaseConfigured } from './supabase';
import { calculateStreakFromLogs, getLocalDateString } from './date';

const GUEST_ASSESSMENT_KEY = 'detoxnet_guest_assessment';
const GUEST_INPUT_KEY = 'detoxnet_guest_input';
const GUEST_PLAN_KEY = 'detoxnet_guest_plan';
const GUEST_LOGS_KEY = 'detoxnet_guest_logs';

/**
 * Lapisan abstraksi penyimpanan data:
 * Bekerja seragam untuk Mode Tamu (localStorage) dan Mode Terdaftar (Supabase).
 */
export const storageService = {
  // Mendapatkan mode user saat ini
  async getUserMode(): Promise<{ mode: UserMode; user: UserProfile | null }> {
    if (!isSupabaseConfigured || !supabase) {
      return { mode: 'guest', user: null };
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        return { mode: 'guest', user: null };
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      return {
        mode: 'authenticated',
        user: profile
          ? {
              id: profile.id,
              full_name: profile.full_name || 'Pengguna DetoxNet',
              current_streak: profile.current_streak,
              longest_streak: profile.longest_streak,
              created_at: profile.created_at,
            }
          : {
              id: session.user.id,
              full_name: session.user.email?.split('@')[0] || 'Pengguna',
              current_streak: 0,
              longest_streak: 0,
              created_at: new Date().toISOString(),
            },
      };
    } catch {
      return { mode: 'guest', user: null };
    }
  },

  // Menyimpan hasil assessment
  async saveAssessment(input: AnalysisInput, result: AnalysisResult): Promise<void> {
    const { mode, user } = await this.getUserMode();

    if (mode === 'authenticated' && user && supabase) {
      await supabase.from('assessments').insert({
        user_id: user.id,
        daily_screen_time_hours: input.daily_screen_time_hours,
        social_media_hours: input.social_media_hours,
        sleep_hours: input.sleep_hours,
        late_night_scrolling: input.late_night_scrolling,
        fomo_score: input.fomo_score,
        stress_level: input.stress_level,
        notifications_per_day: input.notifications_per_day,
        primary_platform: input.primary_platform,
        persona_id: result.persona_id,
        persona_name: result.persona_name,
        persona_summary: result.persona_summary,
        wellbeing_score: result.wellbeing_score,
        risk_level: result.risk_level,
        radar_metrics: result.radar_metrics,
        top_triggers: result.top_triggers,
        show_professional_help: result.show_professional_help,
      });
    } else {
      // Simpan di localStorage untuk Guest
      if (typeof window !== 'undefined') {
        localStorage.setItem(GUEST_INPUT_KEY, JSON.stringify(input));
        localStorage.setItem(GUEST_ASSESSMENT_KEY, JSON.stringify(result));
      }
    }
  },

  // Mengambil assessment terbaru
  async getLatestAssessment(): Promise<{ input: AnalysisInput | null; result: AnalysisResult | null }> {
    const { mode, user } = await this.getUserMode();

    if (mode === 'authenticated' && user && supabase) {
      const { data } = await supabase
        .from('assessments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!data) return { input: null, result: null };

      return {
        input: {
          daily_screen_time_hours: Number(data.daily_screen_time_hours),
          social_media_hours: Number(data.social_media_hours),
          sleep_hours: Number(data.sleep_hours),
          late_night_scrolling: data.late_night_scrolling,
          fomo_score: data.fomo_score,
          stress_level: data.stress_level,
          notifications_per_day: data.notifications_per_day,
          primary_platform: data.primary_platform,
        },
        result: {
          persona_id: data.persona_id,
          persona_name: data.persona_name,
          persona_summary: data.persona_summary,
          wellbeing_score: Number(data.wellbeing_score),
          risk_level: data.risk_level,
          radar_metrics: data.radar_metrics,
          top_triggers: data.top_triggers,
          show_professional_help: data.show_professional_help,
          disclaimer: 'Hasil ini adalah refleksi diri, bukan diagnosis medis.',
          created_at: data.created_at,
        },
      };
    } else {
      if (typeof window !== 'undefined') {
        const rawInput = localStorage.getItem(GUEST_INPUT_KEY);
        const rawRes = localStorage.getItem(GUEST_ASSESSMENT_KEY);
        return {
          input: rawInput ? JSON.parse(rawInput) : null,
          result: rawRes ? JSON.parse(rawRes) : null,
        };
      }
      return { input: null, result: null };
    }
  },

  // Menyimpan Detox Plan
  async saveDetoxPlan(planResponse: DetoxPlanResponse): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_PLAN_KEY, JSON.stringify(planResponse));
    }
  },

  // Mengambil Detox Plan
  async getDetoxPlan(): Promise<DetoxPlanResponse | null> {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(GUEST_PLAN_KEY);
      return raw ? JSON.parse(raw) : null;
    }
    return null;
  },

  // Toggle checklist misi detoks
  async toggleMission(day: number): Promise<DetoxPlanResponse | null> {
    const current = await this.getDetoxPlan();
    if (!current) return null;

    const updatedMissions = current.plan.map((m) => {
      if (m.day === day) {
        const isDone = !m.is_completed;
        return {
          ...m,
          is_completed: isDone,
          completed_at: isDone ? new Date().toISOString() : null,
        };
      }
      return m;
    });

    const updatedPlan: DetoxPlanResponse = { ...current, plan: updatedMissions };
    await this.saveDetoxPlan(updatedPlan);
    return updatedPlan;
  },

  // Check-in harian (Daily Log)
  async saveDailyLog(log: Omit<DailyLogEntry, 'created_at'>): Promise<{ current_streak: number; longest_streak: number }> {
    const { mode, user } = await this.getUserMode();
    const todayStr = log.log_date || getLocalDateString();

    let logs: DailyLogEntry[] = [];
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(GUEST_LOGS_KEY);
      logs = raw ? JSON.parse(raw) : [];
    }

    // Filter dan update log hari ini
    const filtered = logs.filter((l) => l.log_date !== todayStr);
    const newEntry: DailyLogEntry = { ...log, log_date: todayStr, created_at: new Date().toISOString() };
    filtered.push(newEntry);

    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_LOGS_KEY, JSON.stringify(filtered));
    }

    const streakInfo = calculateStreakFromLogs(filtered.map((l) => l.log_date));

    if (mode === 'authenticated' && user && supabase) {
      await supabase.from('daily_logs').upsert({
        user_id: user.id,
        log_date: todayStr,
        actual_screen_time_hours: log.actual_screen_time_hours,
        mood_score: log.mood_score,
        notes: log.notes,
      });

      await supabase.from('profiles').update({
        current_streak: streakInfo.current_streak,
        longest_streak: streakInfo.longest_streak,
      }).eq('id', user.id);
    }

    return streakInfo;
  },

  // Mengambil seluruh Daily Logs
  async getDailyLogs(): Promise<DailyLogEntry[]> {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(GUEST_LOGS_KEY);
      return raw ? JSON.parse(raw) : [];
    }
    return [];
  },

  // Menghapus seluruh data pengguna (Hak Privasi / Settings)
  async clearAllData(): Promise<void> {
    const { mode, user } = await this.getUserMode();
    if (mode === 'authenticated' && user && supabase) {
      await supabase.from('assessments').delete().eq('user_id', user.id);
      await supabase.from('detox_plans').delete().eq('user_id', user.id);
      await supabase.from('daily_logs').delete().eq('user_id', user.id);
      await supabase.from('profiles').update({ current_streak: 0, longest_streak: 0 }).eq('id', user.id);
    }

    if (typeof window !== 'undefined') {
      localStorage.removeItem(GUEST_INPUT_KEY);
      localStorage.removeItem(GUEST_ASSESSMENT_KEY);
      localStorage.removeItem(GUEST_PLAN_KEY);
      localStorage.removeItem(GUEST_LOGS_KEY);
    }
  },
};
