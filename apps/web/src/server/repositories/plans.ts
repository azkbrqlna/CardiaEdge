import { getPool } from '../db';
import { ApiError } from '../errors';
import type { ImmediateAction, PlanDay, StoredPlan, StoredPlanDay } from '../../lib/types';

interface PlanRow {
  id: string;
  user_id: string;
  scan_id: string;
  source: 'gemini' | 'fallback';
  immediate_action: unknown;
  day_number: number;
  title: string;
  description: string;
  breathing_technique: string;
  estimated_minutes: number;
  is_completed: boolean;
  completed_at: Date | null;
  created_at: Date;
}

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

function rowsToStoredPlan(rows: PlanRow[]): StoredPlan {
  const first = rows[0];
  const immediate_action = parseJson<ImmediateAction>(first.immediate_action, {
    title: '',
    technique: '',
    duration_minutes: 0,
    steps: [],
    rationale: '',
  });

  const days: StoredPlanDay[] = rows.map((r) => ({
    id: r.id,
    day: r.day_number,
    title: r.title,
    description: r.description,
    breathing_technique: r.breathing_technique,
    estimated_minutes: r.estimated_minutes,
    is_completed: r.is_completed,
    completed_at: r.completed_at ? r.completed_at.toISOString() : null,
  }));

  return {
    scan_id: first.scan_id,
    source: first.source,
    created_at: first.created_at.toISOString(),
    immediate_action,
    days,
  };
}

/** Idempoten: kembalikan plan yang sudah ada jika scan_id + user_id cocok. */
export async function upsertPlan(
  userId: string,
  payload: {
    scan_id: string;
    source: 'gemini' | 'fallback';
    immediate_action: ImmediateAction;
    plan: PlanDay[];
  },
): Promise<{ plan: StoredPlan; created: boolean }> {
  const pool = getPool();

  // Cek apakah plan untuk scan ini sudah ada milik user yang sama.
  const existing = await getPlanByScanId(userId, payload.scan_id);
  if (existing) {
    return { plan: existing, created: false };
  }

  // Pastikan scan_id ada dan benar-benar milik user ini (mencegah 500 FK / lintas akun).
  const scanOwner = await pool.query(
    'select 1 from public.scans where id = $1 and user_id = $2 limit 1',
    [payload.scan_id, userId],
  );
  if (scanOwner.rowCount === 0) {
    throw new ApiError(404, 'NOT_FOUND', 'Data scan tidak ditemukan.');
  }

  if (payload.plan.length !== 7) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Rencana pemulihan harus berisi tepat 7 hari.');
  }

  const days = [...payload.plan].sort((a, b) => a.day - b.day);
  const dayNumbers = days.map((d) => d.day);
  const uniqueDays = new Set(dayNumbers);
  if (uniqueDays.size !== 7 || !dayNumbers.every((d) => d >= 1 && d <= 7)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Nomor hari harus unik dan bernilai 1 hingga 7.');
  }

  const immediateActionJson = JSON.stringify(payload.immediate_action);

  // Insert 7 baris dalam satu transaksi.
  const client = await pool.connect();
  try {
    await client.query('begin');

    const inserted: PlanRow[] = [];
    for (const day of days) {
      const { rows } = await client.query<PlanRow>(
        `insert into public.recovery_plans
           (user_id, scan_id, source, immediate_action, day_number,
            title, description, breathing_technique, estimated_minutes)
         values ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9)
         returning *`,
        [
          userId,
          payload.scan_id,
          payload.source,
          immediateActionJson,
          day.day,
          day.title,
          day.description,
          day.breathing_technique,
          day.estimated_minutes,
        ],
      );
      inserted.push(rows[0]);
    }

    await client.query('commit');
    return { plan: rowsToStoredPlan(inserted), created: true };
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

export async function getPlanByScanId(
  userId: string,
  scanId: string,
): Promise<StoredPlan | null> {
  const { rows } = await getPool().query<PlanRow>(
    `select * from public.recovery_plans
     where user_id = $1 and scan_id = $2
     order by day_number asc`,
    [userId, scanId],
  );

  if (rows.length === 0) return null;
  return rowsToStoredPlan(rows);
}

/** Ambil protokol terbaru milik user (untuk mempertahankan progres 7 hari meski ada scan harian baru). */
export async function getLatestPlanForUser(userId: string): Promise<StoredPlan | null> {
  const { rows } = await getPool().query<{ scan_id: string }>(
    `select scan_id from public.recovery_plans
     where user_id = $1
     order by created_at desc
     limit 1`,
    [userId],
  );

  const latestScanId = rows[0]?.scan_id;
  if (!latestScanId) return null;
  return getPlanByScanId(userId, latestScanId);
}

export async function markDayCompleted(
  userId: string,
  planDayId: string,
  isCompleted: boolean,
): Promise<StoredPlanDay | null> {
  const { rows } = await getPool().query<PlanRow>(
    `update public.recovery_plans
     set is_completed = $1,
         completed_at = case when $1 then now() else null end
     where id = $2 and user_id = $3
     returning *`,
    [isCompleted, planDayId, userId],
  );

  if (!rows[0]) return null;
  const r = rows[0];
  return {
    id: r.id,
    day: r.day_number,
    title: r.title,
    description: r.description,
    breathing_technique: r.breathing_technique,
    estimated_minutes: r.estimated_minutes,
    is_completed: r.is_completed,
    completed_at: r.completed_at ? r.completed_at.toISOString() : null,
  };
}

export async function deleteAllPlansForUser(userId: string): Promise<void> {
  await getPool().query('delete from public.recovery_plans where user_id = $1', [userId]);
}
