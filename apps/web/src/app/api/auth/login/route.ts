import { ApiError } from '@/server/errors';
import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { verifyPassword } from '@/server/password';
import { assertWithinLimit, clearFailures, getClientIp, recordFailure } from '@/server/ratelimit';
import { findCredentialsByEmail, findPublicUserById } from '@/server/repositories/users';
import { loginSchema } from '@/server/schemas';
import { startSession } from '@/server/session';

const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 10;

export const POST = withApiErrors(async (request) => {
  assertSameOrigin(request);

  const ip = getClientIp(request);
  const ipKey = `login:ip:${ip}`;
  assertWithinLimit(ipKey, MAX_FAILURES);

  const payload = parseBody(loginSchema, await readJson(request));
  const emailKey = `login:email:${payload.email}`;
  assertWithinLimit(emailKey, MAX_FAILURES);

  const credentials = await findCredentialsByEmail(payload.email);
  const isValid = await verifyPassword(payload.password, credentials?.passwordHash ?? null);

  if (!credentials || !isValid) {
    recordFailure(ipKey, WINDOW_MS);
    recordFailure(emailKey, WINDOW_MS);
    // Pesan sengaja generik: jangan membocorkan email mana yang terdaftar.
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi salah.');
  }

  const user = await findPublicUserById(credentials.id);
  if (!user) {
    recordFailure(ipKey, WINDOW_MS);
    recordFailure(emailKey, WINDOW_MS);
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi salah.');
  }

  clearFailures(ipKey);
  clearFailures(emailKey);
  await startSession(user.id);
  return jsonOk({ user });
});
