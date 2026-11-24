import {
  AnalysisInput,
  AnalysisResult,
  DetoxPlanResponse,
  DailyLogEntry,
  UserProfile,
  UserMode,
} from './types';
import { calculateStreakFromLogs, getLocalDateString } from './date';

const GUEST_ASSESSMENT_KEY = 'detoxnet_guest_assessment';
const GUEST_INPUT_KEY = 'detoxnet_guest_input';
const GUEST_PLAN_KEY = 'detoxnet_guest_plan';
const GUEST_LOGS_KEY = 'detoxnet_guest_logs';
const AUTH_TOKEN_KEY = 'detoxnet_auth_token';

/**
 * Lapisan abstraksi penyimpanan data:
 * Bekerja seragam untuk Mode Tamu (localStorage) dan Mode Terdaftar (PostgreSQL via Backend API).
 */
export const storageService = {
  // Mendapatkan status mode user saat ini
  async getUserMode(): Promise<{ mode: UserMode; user: UserProfile | null }> {
    if (typeof window === 'undefined') {
      return { mode: 'guest', user: null };
    }

    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      return { mode: 'guest', user: null };
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const user = await res.json();
        return { mode: 'authenticated', user };
      }
    } catch {
      // Fallback ke guest jika backend offline
    }

    return { mode: 'guest', user: null };
  },

  // Menyimpan hasil assessment
  async saveAssessment(input: AnalysisInput, result: AnalysisResult): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_INPUT_KEY, JSON.stringify(input));
      localStorage.setItem(GUEST_ASSESSMENT_KEY, JSON.stringify(result));
    }
  },

  // Mengambil assessment terbaru
  async getLatestAssessment(): Promise<{ input: AnalysisInput | null; result: AnalysisResult | null }> {
    if (typeof window !== 'undefined') {
      const rawInput = localStorage.getItem(GUEST_INPUT_KEY);
      const rawRes = localStorage.getItem(GUEST_ASSESSMENT_KEY);
      return {
        input: rawInput ? JSON.parse(rawInput) : null,
        result: rawRes ? JSON.parse(rawRes) : null,
      };
    }
    return { input: null, result: null };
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
    const todayStr = log.log_date || getLocalDateString();

    let logs: DailyLogEntry[] = [];
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(GUEST_LOGS_KEY);
      logs = raw ? JSON.parse(raw) : [];
    }

    const filtered = logs.filter((l) => l.log_date !== todayStr);
    const newEntry: DailyLogEntry = { ...log, log_date: todayStr, created_at: new Date().toISOString() };
    filtered.push(newEntry);

    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_LOGS_KEY, JSON.stringify(filtered));
    }

    return calculateStreakFromLogs(filtered.map((l) => l.log_date));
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
    if (typeof window !== 'undefined') {
      localStorage.removeItem(GUEST_INPUT_KEY);
      localStorage.removeItem(GUEST_ASSESSMENT_KEY);
      localStorage.removeItem(GUEST_PLAN_KEY);
      localStorage.removeItem(GUEST_LOGS_KEY);
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  },
};
