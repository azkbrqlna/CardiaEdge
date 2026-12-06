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
  getLatestPlan(): Promise<StoredPlan | null>;
  savePlan(scanId: string, res: RecoveryPlanResponse): Promise<StoredPlan>;
  setMissionCompleted(planDayId: string, done: boolean): Promise<StoredPlanDay | null>;
  upsertLog(log: DailyLog): Promise<DailyLog>;
  listLogs(): Promise<DailyLog[]>;
  deleteAllData(): Promise<void>;
  deleteAccount(): Promise<void>;
}

export const remoteStorage: StorageAdapter = {
  async saveScan(scanMode, input, result) {
    const res = await fetch('/api/data/scans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scan_mode: scanMode, input, result }),
    });
    if (!res.ok) throw new Error('Gagal menyimpan scan ke server.');
    const data = await res.json();
    return data.scan;
  },

  async getLatestScan() {
    const res = await fetch('/api/data/scans/latest', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.scan;
  },

  async listScans(limit = 14) {
    const res = await fetch(`/api/data/scans?limit=${limit}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.scans;
  },

  async getPlan(scanId) {
    const res = await fetch(`/api/data/plans?scan_id=${scanId}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.plan;
  },

  async getLatestPlan() {
    const res = await fetch('/api/data/plans', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.plan;
  },

  async savePlan(scanId, resPlan) {
    const res = await fetch('/api/data/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scan_id: scanId,
        source: resPlan.source,
        immediate_action: resPlan.immediate_action,
        plan: resPlan.plan,
      }),
    });
    if (!res.ok) throw new Error('Gagal menyimpan rencana pemulihan ke server.');
    const data = await res.json();
    return data.plan;
  },

  async setMissionCompleted(planDayId, done) {
    const res = await fetch(`/api/data/plans/${planDayId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_completed: done }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.day;
  },

  async upsertLog(log) {
    const logDate = log.log_date || getLocalDateString();
    const res = await fetch(`/api/data/logs/${logDate}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(log),
    });
    if (!res.ok) throw new Error('Gagal menyimpan log harian.');
    const data = await res.json();
    return data.log;
  },

  async listLogs() {
    const res = await fetch('/api/data/logs', { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.logs;
  },

  async deleteAllData() {
    const res = await fetch('/api/data/me/data', { method: 'DELETE' });
    if (!res.ok) throw new Error('Gagal menghapus data di server.');
  },

  async deleteAccount() {
    const res = await fetch('/api/data/me', { method: 'DELETE' });
    if (!res.ok) throw new Error('Gagal menghapus akun. Silakan coba lagi.');
  },
};

export function getStorage(): StorageAdapter {
  return remoteStorage;
}
