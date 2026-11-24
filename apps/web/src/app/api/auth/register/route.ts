import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { hashPassword } from '@/server/password';
import { assertWithinLimit, getClientIp, recordFailure } from '@/server/ratelimit';
import { createUser } from '@/server/repositories/users';
import { registerSchema } from '@/server/schemas';
import { startSession } from '@/server/session';

const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 10;

export const POST = withApiErrors(async (request) => {
  assertSameOrigin(request);

  // Registrasi dihitung sebagai percobaan: mencegah pembuatan akun massal.
  const ipKey = `register:${getClientIp(request)}`;
  assertWithinLimit(ipKey, MAX_ATTEMPTS);

  const payload = parseBody(registerSchema, await readJson(request));

  let user;
  try {
    user = await createUser({
      email: payload.email,
      passwordHash: await hashPassword(payload.password),
      fullName: payload.full_name,
    });
  } catch (error) {
    recordFailure(ipKey, WINDOW_MS);
    throw error;
  }

  await startSession(user.id);
  return jsonOk({ user }, 201);
});
