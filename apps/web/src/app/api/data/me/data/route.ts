import { assertSameOrigin, jsonOk, withApiErrors } from '@/server/http';
import { deleteAllScansForUser } from '@/server/repositories/scans';
import { deleteAllPlansForUser } from '@/server/repositories/plans';
import { deleteAllLogsForUser } from '@/server/repositories/logs';
import { deleteUser } from '@/server/repositories/users';
import { requireUserId, endSession } from '@/server/session';

export const runtime = 'nodejs';

/** DELETE /api/data/me/data — hapus semua scan, plan, dan log. Akun tetap ada. */
export const DELETE = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();

  await Promise.all([
    deleteAllScansForUser(userId),
    deleteAllPlansForUser(userId),
    deleteAllLogsForUser(userId),
  ]);

  return jsonOk(null, 204);
});
