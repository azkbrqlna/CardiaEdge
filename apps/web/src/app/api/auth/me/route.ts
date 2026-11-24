import { ApiError } from '@/server/errors';
import { jsonOk, withApiErrors } from '@/server/http';
import { findPublicUserById } from '@/server/repositories/users';
import { getSessionUserId } from '@/server/session';

export const GET = withApiErrors(async () => {
  const userId = await getSessionUserId();
  if (!userId) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Anda belum masuk.');
  }

  const user = await findPublicUserById(userId);
  if (!user) {
    // Akun dihapus tetapi cookie masih ada: anggap sesi tidak valid.
    throw new ApiError(401, 'UNAUTHENTICATED', 'Akun tidak ditemukan. Silakan masuk kembali.');
  }

  return jsonOk({ user });
});
