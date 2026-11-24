import bcrypt from 'bcryptjs';

const BCRYPT_COST = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

/**
 * Hash statis untuk email yang tidak terdaftar. Tetap menjalankan bcrypt.compare
 * agar waktu respons login tidak membocorkan email mana yang terdaftar.
 */
const TIMING_GUARD_HASH = '$2b$12$2TAyBJBHXXwCW3KVuFpJ8eHb3hqZbBbAsnMSzJL4QN1mSPe8SPUGy';

export async function verifyPassword(password: string, passwordHash: string | null): Promise<boolean> {
  const isMatch = await bcrypt.compare(password, passwordHash ?? TIMING_GUARD_HASH);
  return passwordHash !== null && isMatch;
}
