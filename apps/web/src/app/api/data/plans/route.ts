import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { createPlanSchema } from '@/server/schemas/plan';
import { upsertPlan, getPlanByScanId } from '@/server/repositories/plans';
import { requireUserId } from '@/server/session';
import { ApiError } from '@/server/errors';

export const runtime = 'nodejs';

export const POST = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const body = parseBody(createPlanSchema, await readJson(request));

  const { plan, created } = await upsertPlan(userId, body);
  return jsonOk({ plan }, created ? 201 : 200);
});

export const GET = withApiErrors(async (request) => {
  assertSameOrigin(request);
  const userId = await requireUserId();

  const scanId = new URL(request.url).searchParams.get('scan_id');
  if (!scanId) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Parameter scan_id wajib diisi.');
  }

  const plan = await getPlanByScanId(userId, scanId);
  return jsonOk({ plan });
});
