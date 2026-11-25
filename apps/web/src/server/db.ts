import { Pool } from 'pg';

/**
 * Satu Pool untuk seluruh proses (dipakai ulang saat HMR di dev).
 * Hanya boleh diimpor dari kode server: repository & Route Handlers.
 */
const globalForDb = globalThis as unknown as { cardiaedgePool?: Pool };

export function getPool(): Pool {
  if (!globalForDb.cardiaedgePool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL belum diset. Periksa file .env Anda.');
    }

    globalForDb.cardiaedgePool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  return globalForDb.cardiaedgePool;
}
