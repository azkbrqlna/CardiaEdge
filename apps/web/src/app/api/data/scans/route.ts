import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { createScan, listScans, serializeScan } from '@/server/repositories/scans';
import { createScanApiSchema } from '@/server/schemas/scan';
import { requireUserId } from '@/server/session';

export const POST = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const body = parseBody(createScanApiSchema, await readJson(request));
  const scan = await createScan(userId, body);
  return jsonOk({ scan: serializeScan(scan) }, 201);
});

export const GET = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const searchParams = new URL(request.url).searchParams;
  const raw = searchParams.get('limit');
  const limit = raw !== null ? Math.min(Math.max(parseInt(raw, 10) || 14, 1), 100) : 14;
  const rows = await listScans(userId, limit);
  return jsonOk({ scans: rows.map(serializeScan) });
});
