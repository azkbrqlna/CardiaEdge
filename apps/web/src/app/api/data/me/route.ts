import { assertSameOrigin, jsonOk, withApiErrors } from '@/server/http';
import { deleteUser } from '@/server/repositories/users';
import { requireUserId, endSession } from '@/server/session';

export const runtime = 'nodejs';

/** DELETE /api/data/me — hapus akun beserta seluruh data (cascade di DB) + hapus cookie. */
export const DELETE = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();

  // ON DELETE CASCADE di FK scans/plans/logs memastikan semua data ikut terhapus.
  await deleteUser(userId);
  await endSession();

  return jsonOk(null, 204);
});
