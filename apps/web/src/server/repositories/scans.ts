import { getPool } from '../db';
import type { ScanMetricsInput, ScanMode, AnalysisResult, StoredScan } from '../../lib/types';

export type StoredScanRow = {
  id: string;
  user_id: string;
  scan_mode: ScanMode;
  heart_rate_bpm: number;
  rmssd_ms: number;
  sdnn_ms: number;
  pnn50_pct: number;
  lf_hf_ratio: number;
  signal_quality: number;
  irregular_rhythm_flag: boolean;
  sleep_hours: number;
  caffeine_cups: number;
  activity_context: string;
  profile_id: number;
  profile_name: string;
  profile_summary: string;
  stress_score: number;
  sympathetic_pct: number;
  parasympathetic_pct: number;
  risk_level: string;
  radar_metrics: unknown;
  top_triggers: unknown;
  show_professional_help: boolean;
  created_at: Date;
};

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return (value as T) ?? fallback;
}

export function serializeScan(row: StoredScanRow): StoredScan {
  const radar = parseJson<StoredScan['result']['radar_metrics']>(row.radar_metrics, {
    vagal_tone: 0,
    autonomic_balance: 0,
    cardiac_calm: 0,
    recovery_readiness: 0,
  });
  const triggers = parseJson<string[]>(row.top_triggers, []);

  return {
    id: row.id,
    created_at: row.created_at.toISOString(),
    scan_mode: row.scan_mode,
    input: {
      heart_rate_bpm: Number(row.heart_rate_bpm),
      rmssd_ms: Number(row.rmssd_ms),
      sdnn_ms: Number(row.sdnn_ms),
      pnn50_pct: Number(row.pnn50_pct),
      lf_hf_ratio: Number(row.lf_hf_ratio),
      signal_quality: Number(row.signal_quality),
      irregular_rhythm_flag: Boolean(row.irregular_rhythm_flag),
      sleep_hours: Number(row.sleep_hours),
      caffeine_cups: Number(row.caffeine_cups),
      activity_context: row.activity_context as StoredScan['input']['activity_context'],
    },
    result: {
      profile_id: Number(row.profile_id),
      profile_name: row.profile_name,
      profile_summary: row.profile_summary,
      stress_score: Number(row.stress_score),
      sympathetic_pct: Number(row.sympathetic_pct),
      parasympathetic_pct: Number(row.parasympathetic_pct),
      risk_level: row.risk_level as StoredScan['result']['risk_level'],
      radar_metrics: radar,
      top_triggers: triggers,
      show_professional_help: Boolean(row.show_professional_help),
      disclaimer: '',
    },
  };
}

export async function createScan(userId: string, payload: {
  scan_mode: ScanMode;
  input: ScanMetricsInput;
  result: AnalysisResult;
}): Promise<StoredScanRow> {
  const {
    heart_rate_bpm,
    rmssd_ms,
    sdnn_ms,
    pnn50_pct,
    lf_hf_ratio,
    signal_quality,
    irregular_rhythm_flag,
    sleep_hours,
    caffeine_cups,
    activity_context,
  } = payload.input;

  const {
    profile_id,
    profile_name,
    profile_summary,
    stress_score,
    sympathetic_pct,
    parasympathetic_pct,
    risk_level,
    radar_metrics,
    top_triggers,
    show_professional_help,
  } = payload.result;

  const { rows } = await getPool().query<StoredScanRow>(
    `insert into public.scans
       (user_id, scan_mode, heart_rate_bpm, rmssd_ms, sdnn_ms, pnn50_pct,
        lf_hf_ratio, signal_quality, irregular_rhythm_flag, sleep_hours,
        caffeine_cups, activity_context, profile_id, profile_name, profile_summary,
        stress_score, sympathetic_pct, parasympathetic_pct, risk_level,
        radar_metrics, top_triggers, show_professional_help)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
             $13, $14, $15, $16, $17, $18, $19,
             $20::jsonb, $21::jsonb, $22)
     returning id, user_id, scan_mode, heart_rate_bpm, rmssd_ms, sdnn_ms, pnn50_pct,
             lf_hf_ratio, signal_quality, irregular_rhythm_flag, sleep_hours,
             caffeine_cups, activity_context, profile_id, profile_name, profile_summary,
             stress_score, sympathetic_pct, parasympathetic_pct, risk_level,
             radar_metrics, top_triggers, show_professional_help, created_at`,
    [
      userId,
      payload.scan_mode,
      heart_rate_bpm,
      rmssd_ms,
      sdnn_ms,
      pnn50_pct,
      lf_hf_ratio,
      signal_quality,
      irregular_rhythm_flag,
      sleep_hours,
      caffeine_cups,
      activity_context,
      profile_id,
      profile_name,
      profile_summary,
      stress_score,
      sympathetic_pct,
      parasympathetic_pct,
      risk_level,
      typeof radar_metrics === 'string' ? radar_metrics : JSON.stringify(radar_metrics),
      typeof top_triggers === 'string' ? top_triggers : JSON.stringify(top_triggers),
      show_professional_help,
    ],
  );

  return rows[0];
}

export async function getLatestScan(userId: string): Promise<StoredScanRow | null> {
  const { rows } = await getPool().query<StoredScanRow>(
    `select * from public.scans
     where user_id = $1
     order by created_at desc
     limit 1`,
    [userId],
  );
  return rows[0] ?? null;
}

export async function listScans(userId: string, limit = 14): Promise<StoredScanRow[]> {
  const { rows } = await getPool().query<StoredScanRow>(
    `select * from public.scans
     where user_id = $1
     order by created_at desc
     limit $2`,
    [userId, Math.min(limit, 100)],
  );
  return rows;
}

export async function deleteAllScansForUser(userId: string): Promise<void> {
  await getPool().query('delete from public.scans where user_id = $1', [userId]);
}
