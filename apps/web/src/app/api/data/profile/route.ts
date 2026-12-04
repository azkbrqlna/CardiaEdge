import { z } from 'zod';
import { ApiError } from '@/server/errors';
import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { findPublicUserById, upsertUserProfile } from '@/server/repositories/users';
import { getSessionUserId } from '@/server/session';

const profileSchema = z.object({
  age_group: z.enum(['18-24', '25-34', '35-44', '45+']),
  baseline_sleep_hours: z.number().min(2).max(12),
  baseline_caffeine_cups: z.number().int().min(0).max(8),
  default_activity_context: z.enum([
    'Istirahat',
    'Kerja/Belajar',
    'Setelah Kafein',
    'Kurang Tidur',
    'Pasca Olahraga',
  ]),
  exercise_frequency: z.enum(['Jarang', '1-2x/minggu', '3-4x/minggu', '5+x/minggu']),
  primary_goal: z.enum([
    'Kelola Stres',
    'Perbaiki Tidur',
    'Fokus Kerja/Kuliah',
    'Kebugaran Jantung',
  ]),
});

export const GET = withApiErrors(async () => {
  const userId = await getSessionUserId();
  if (!userId) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Anda belum masuk.');
  }

  const user = await findPublicUserById(userId);
  if (!user) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Akun tidak ditemukan.');
  }

  return jsonOk({
    onboarding_completed: user.onboarding_completed,
    profile: user.profile,
  });
});

export const POST = withApiErrors(async (request) => {
  assertSameOrigin(request);

  const userId = await getSessionUserId();
  if (!userId) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Anda belum masuk.');
  }

  const payload = parseBody(profileSchema, await readJson(request));
  const profile = await upsertUserProfile(userId, payload);

  return jsonOk({
    onboarding_completed: true,
    profile,
  });
});
