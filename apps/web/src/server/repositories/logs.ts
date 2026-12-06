import { getPool } from '../db';
import type { DailyLog } from '../../lib/types';

interface LogRow {
  id: string;
  user_id: string;
  log_date: string;
  morning_bpm: string | null;
  morning_rmssd: string | null;
  mood_score: number | null;
  sleep_hours: string | null;
  notes: string | null;
  created_at: Date;
}

const LOG_COLUMNS =
  'id, user_id, log_date::text as log_date, morning_bpm, morning_rmssd, mood_score, sleep_hours, notes, created_at';

function toLog(row: LogRow): DailyLog {
  return {
    log_date: typeof row.log_date === 'string' ? row.log_date.slice(0, 10) : String(row.log_date),
    morning_bpm: row.morning_bpm !== null ? Number(row.morning_bpm) : null,
    morning_rmssd: row.morning_rmssd !== null ? Number(row.morning_rmssd) : null,
    mood_score: row.mood_score,
    sleep_hours: row.sleep_hours !== null ? Number(row.sleep_hours) : null,
    notes: row.notes,
  };
}

/** Upsert log harian berdasarkan (user_id, log_date). */
export async function upsertLog(
  userId: string,
  logDate: string,
  patch: {
    morning_bpm?: number | null;
    morning_rmssd?: number | null;
    mood_score?: number | null;
    sleep_hours?: number | null;
    notes?: string | null;
  },
): Promise<DailyLog> {
  const hasNotes = Object.prototype.hasOwnProperty.call(patch, 'notes');
  const { rows } = await getPool().query<LogRow>(
    `insert into public.daily_logs
       (user_id, log_date, morning_bpm, morning_rmssd, mood_score, sleep_hours, notes)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (user_id, log_date) do update set
       morning_bpm    = coalesce($3, excluded.morning_bpm,    daily_logs.morning_bpm),
       morning_rmssd  = coalesce($4, excluded.morning_rmssd,  daily_logs.morning_rmssd),
       mood_score     = coalesce($5, excluded.mood_score,     daily_logs.mood_score),
       sleep_hours    = coalesce($6, excluded.sleep_hours,    daily_logs.sleep_hours),
       notes          = case when $8 then $7 else daily_logs.notes end
     returning ${LOG_COLUMNS}`,
    [
      userId,
      logDate,
      patch.morning_bpm ?? null,
      patch.morning_rmssd ?? null,
      patch.mood_score ?? null,
      patch.sleep_hours ?? null,
      patch.notes ?? null,
      hasNotes,
    ],
  );
  return toLog(rows[0]);
}

/** Ambil semua log milik user, urut naik, maksimal 400 baris. */
export async function listLogs(userId: string): Promise<DailyLog[]> {
  const { rows } = await getPool().query<LogRow>(
    `select ${LOG_COLUMNS} from public.daily_logs
     where user_id = $1
     order by log_date asc
     limit 400`,
    [userId],
  );
  return rows.map(toLog);
}

export async function deleteAllLogsForUser(userId: string): Promise<void> {
  await getPool().query('delete from public.daily_logs where user_id = $1', [userId]);
}
