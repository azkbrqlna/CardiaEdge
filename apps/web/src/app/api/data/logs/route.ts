import { assertSameOrigin, jsonOk, withApiErrors } from '@/server/http';
import { listLogs } from '@/server/repositories/logs';
import { requireUserId } from '@/server/session';

export const runtime = 'nodejs';

export const GET = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const logs = await listLogs(userId);
  return jsonOk({ logs });
});
