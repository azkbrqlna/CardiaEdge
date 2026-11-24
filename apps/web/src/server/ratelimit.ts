import { ApiError } from './errors';

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Rate limiter in-memory sederhana (per proses) untuk percobaan yang GAGAL.
 * Deploy memakai satu proses Next.js (`output: standalone`), jadi cukup untuk
 * melindungi /api/auth/login & /api/auth/register dari brute force.
 */
const buckets = new Map<string, Bucket>();
const MAX_TRACKED_KEYS = 10_000;

function pruneIfNeeded(now: number): void {
  if (buckets.size <= MAX_TRACKED_KEYS) return;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

function activeBucket(key: string, now: number): Bucket | null {
  const bucket = buckets.get(key);
  return bucket && bucket.resetAt > now ? bucket : null;
}

/** Tolak bila kuota percobaan gagal untuk key ini sudah habis. */
export function assertWithinLimit(key: string, limit: number): void {
  const now = Date.now();
  pruneIfNeeded(now);

  const bucket = activeBucket(key, now);
  if (!bucket || bucket.count < limit) return;

  const minutes = Math.max(1, Math.ceil((bucket.resetAt - now) / 60_000));
  throw new ApiError(
    429,
    'RATE_LIMITED',
    `Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.`,
  );
}

/** Catat satu percobaan gagal; percobaan berhasil tidak dihitung. */
export function recordFailure(key: string, windowMs: number): void {
  const now = Date.now();
  const bucket = activeBucket(key, now);

  if (bucket) {
    bucket.count += 1;
    return;
  }
  buckets.set(key, { count: 1, resetAt: now + windowMs });
}

/** Reset hitungan untuk key (mis. setelah login berhasil). */
export function clearFailures(key: string): void {
  buckets.delete(key);
}

/** IP klien dari X-Forwarded-For (proksi tepercaya) dengan fallback. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}
