import { unstable_rethrow } from 'next/navigation';
import { z } from 'zod';
import { ApiError, ErrorCode, errorBody } from './errors';

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 422,
  UNAUTHENTICATED: 401,
  INVALID_CREDENTIALS: 401,
  EMAIL_TAKEN: 409,
  FORBIDDEN: 403,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RATE_LIMITED: 429,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
};

function json(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export function jsonOk<T>(body: T, status = 200): Response {
  if (status === 204) {
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
  return json(body, status);
}

export function jsonError(code: ErrorCode, message: string): Response {
  return json(errorBody(code, message), STATUS_BY_CODE[code]);
}

/** Pesan validasi pertama; tipe data yang hilang diganti pesan umum agar ramah. */
function firstIssueMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) {
    return 'Data yang dikirim belum lengkap atau tidak valid.';
  }
  const path = issue.path.length > 0 ? `[${issue.path.join('.')}] ` : '';
  if (issue.code === 'invalid_type') {
    return `${path}Data belum lengkap atau tipe tidak valid.`;
  }
  return `${path}${issue.message}`;
}

export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(422, 'VALIDATION_ERROR', firstIssueMessage(parsed.error));
  }
  return parsed.data;
}

export async function readJson(request: Request): Promise<unknown> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.toLowerCase().startsWith('application/json') === false) {
    throw new ApiError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'Permintaan harus dikirim dengan Content-Type: application/json.',
    );
  }

  try {
    return await request.json();
  } catch {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Isi permintaan bukan JSON yang valid.');
  }
}

/**
 * Tolak request mutasi lintas situs: Origin harus sama dengan host tujuan.
 * Klien non-browser (tanpa header Origin) tetap dilayani.
 */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get('origin');
  if (!origin) return;

  const requestHost = request.headers.get('x-forwarded-host') ?? request.headers.get('host');

  let originHost: string | null = null;
  try {
    originHost = new URL(origin).host;
  } catch {
    originHost = null;
  }

  if (!originHost || !requestHost || originHost !== requestHost) {
    throw new ApiError(403, 'FORBIDDEN', 'Asal permintaan tidak diizinkan.');
  }
}

/**
 * Pembungkus Route Handler: satu tempat memetakan error ke
 * `{ error: { code, message } }`. Stack trace tidak pernah bocor ke klien.
 */
export function withApiErrors<Context>(
  handler: (request: Request, context: Context) => Promise<Response>,
): (request: Request, context: Context) => Promise<Response> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      // Error internal Next.js (prerender/redirect) harus dilempar ulang,
      // bukan diubah menjadi 500 buatan aplikasi.
      unstable_rethrow(error);
      if (error instanceof ApiError) {
        return jsonError(error.code, error.message);
      }
      console.error('[api] unhandled error:', error instanceof Error ? error.message : error);
      return jsonError('INTERNAL_ERROR', 'Terjadi kendala di server. Silakan coba lagi.');
    }
  };
}
