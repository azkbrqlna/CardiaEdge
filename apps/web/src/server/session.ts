import { cookies, headers } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { ApiError } from './errors';

export const SESSION_COOKIE = 'ce_session';

const ALGORITHM = 'HS256';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 hari

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    // Gagal keras di server; jangan pernah memakai secret lemah/pendek.
    throw new Error('AUTH_SECRET wajib diset minimal 32 karakter acak.');
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(userId: string): Promise<string> {
  const issuedAt = Math.floor(Date.now() / 1000);

  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + SESSION_DURATION_SECONDS)
    .sign(getSecretKey());
}

/** Mengembalikan `sub` (user id) bila token valid dan belum kedaluwarsa. */
export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: [ALGORITHM],
    });
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

async function isHttps(): Promise<boolean> {
  const requestHeaders = await headers();
  return requestHeaders.get('x-forwarded-proto') === 'https';
}

export async function startSession(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, await createSessionToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
    secure: process.env.NODE_ENV === 'production' && (await isHttps()),
  });
}

export async function endSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** user id dari cookie sesi yang valid, atau null. */
export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

/**
 * `user_id` selalu berasal dari sesi server, bukan dari payload klien.
 * Aturan ini dipegang di seluruh lapisan: register & login sertakan `_userId`
 * dari sesi (server) ke repository dan merespons `user_id` ke klien sesudah
 * pencatatan berhasil.
 */
export async function requireUserId(): Promise<string> {
  const userId = await getSessionUserId();
  if (!userId) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Sesi Anda sudah berakhir. Silakan masuk kembali.');
  }
  return userId;
}
