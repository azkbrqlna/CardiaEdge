import { assertSameOrigin, jsonOk, withApiErrors } from '@/server/http';
import { getLatestScan, serializeScan } from '@/server/repositories/scans';
import { requireUserId } from '@/server/session';

export const GET = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const scan = await getLatestScan(userId);
  return jsonOk({ scan: scan ? serializeScan(scan) : null });
});
