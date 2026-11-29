import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { upsertLogSchema } from '@/server/schemas/log';
import { upsertLog } from '@/server/repositories/logs';
import { requireUserId } from '@/server/session';
import { ApiError } from '@/server/errors';

// log_date format: YYYY-MM-DD (tanggal lokal perangkat, dikirim dari client)
function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() + 1 === month && dt.getUTCDate() === day;
}

type Context = { params: Promise<{ log_date: string }> };

export const PUT = withApiErrors(async (request, context: Context) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const { log_date } = await context.params;

  if (!isValidCalendarDate(log_date)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Format tanggal tidak valid. Gunakan YYYY-MM-DD.');
  }

  const body = parseBody(upsertLogSchema, await readJson(request));
  const log = await upsertLog(userId, log_date, body);

  return jsonOk({ log });
});
