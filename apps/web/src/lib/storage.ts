import { STORAGE_KEYS } from './constants';
import { getLocalDateString } from './date';
import type {
  AnalysisResult,
  DailyLog,
  RecoveryPlanResponse,
  ScanMetricsInput,
  ScanMode,
  StoredPlan,
  StoredPlanDay,
  StoredScan,
} from './types';

export interface StorageAdapter {
  saveScan(scanMode: ScanMode, input: ScanMetricsInput, result: AnalysisResult): Promise<StoredScan>;
  getLatestScan(): Promise<StoredScan | null>;
  listScans(limit?: number): Promise<StoredScan[]>;
  getPlan(scanId: string): Promise<StoredPlan | null>;
  savePlan(scanId: string, res: RecoveryPlanResponse): Promise<StoredPlan>;
  setMissionCompleted(planDayId: string, done: boolean): Promise<StoredPlanDay | null>;
  upsertLog(log: DailyLog): Promise<DailyLog>;
  listLogs(): Promise<DailyLog[]>;
  deleteAllData(): Promise<void>;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika penyimpanan lokal diblokir mode privat.
  }
}

export const guestStorage: StorageAdapter = {
  async saveScan(scanMode, input, result) {
    const scan: StoredScan = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `scan-${Date.now()}`,
      created_at: new Date().toISOString(),
      scan_mode: scanMode,
      input,
      result,
    };
    const existing = readJson<StoredScan[]>(STORAGE_KEYS.scans, []);
    writeJson(STORAGE_KEYS.scans, [scan, ...existing].slice(0, 30));
    return scan;
  },

  async getLatestScan() {
    const scans = readJson<StoredScan[]>(STORAGE_KEYS.scans, []);
    return scans[0] ?? null;
  },

  async listScans(limit = 14) {
    const scans = readJson<StoredScan[]>(STORAGE_KEYS.scans, []);
    return scans.slice(0, limit);
  },

  async getPlan(scanId) {
    const plans = readJson<Record<string, StoredPlan>>(STORAGE_KEYS.protocol, {});
    return plans[scanId] ?? null;
  },

  async savePlan(scanId, res) {
    const plans = readJson<Record<string, StoredPlan>>(STORAGE_KEYS.protocol, {});
    if (plans[scanId]) return plans[scanId];

    const stored: StoredPlan = {
      scan_id: scanId,
      source: res.source,
      immediate_action: res.immediate_action,
      days: res.plan.map((item) => ({
        ...item,
        id: `${scanId}:day:${item.day}`,
        is_completed: false,
        completed_at: null,
      })),
    };
    plans[scanId] = stored;
    writeJson(STORAGE_KEYS.protocol, plans);
    return stored;
  },

  async setMissionCompleted(planDayId, done) {
    const plans = readJson<Record<string, StoredPlan>>(STORAGE_KEYS.protocol, {});
    let updated: StoredPlanDay | null = null;

    for (const scanId of Object.keys(plans)) {
      const plan = plans[scanId];
      const nextDays = plan.days.map((d) => {
        if (d.id !== planDayId) return d;
        updated = {
          ...d,
          is_completed: done,
          completed_at: done ? new Date().toISOString() : null,
        };
        return updated;
      });
      plans[scanId] = { ...plan, days: nextDays };
    }

    if (updated) {
      writeJson(STORAGE_KEYS.protocol, plans);
    }
    return updated;
  },

  async upsertLog(log) {
    const logDate = log.log_date || getLocalDateString();
    const entry: DailyLog = { ...log, log_date: logDate };
    const existing = readJson<DailyLog[]>(STORAGE_KEYS.logs, []);
    const next = [...existing.filter((l) => l.log_date !== logDate), entry].sort((a, b) =>
      a.log_date.localeCompare(b.log_date),
    );
    writeJson(STORAGE_KEYS.logs, next);
    return entry;
  },

  async listLogs() {
    return readJson<DailyLog[]>(STORAGE_KEYS.logs, []).sort((a, b) =>
      a.log_date.localeCompare(b.log_date),
    );
  },

  async deleteAllData() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(STORAGE_KEYS.scans);
      window.localStorage.removeItem(STORAGE_KEYS.protocol);
      window.localStorage.removeItem(STORAGE_KEYS.logs);
      window.localStorage.removeItem(STORAGE_KEYS.mode);
    } catch {
      // abaikan
    }
  },
};

export function getStorage(isUser: boolean): StorageAdapter {
  return isUser ? remoteStorage : guestStorage;
}
