import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { upsertLogSchema } from '@/server/schemas/log';
import { upsertLog } from '@/server/repositories/logs';
import { requireUserId } from '@/server/session';
import { ApiError } from '@/server/errors';

export const runtime = 'nodejs';

// log_date format: YYYY-MM-DD (tanggal lokal perangkat, dikirim dari client)
const LOG_DATE_RE = /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/;

type Context = { params: Promise<{ log_date: string }> };

export const PUT = withApiErrors(async (request, context: Context) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const { log_date } = await context.params;

  if (!LOG_DATE_RE.test(log_date)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Format tanggal tidak valid. Gunakan YYYY-MM-DD.');
  }

  const body = parseBody(upsertLogSchema, await readJson(request));
  const log = await upsertLog(userId, log_date, body);

  return jsonOk({ log });
});
