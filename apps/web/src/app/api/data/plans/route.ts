import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { createPlanSchema, uuidSchema } from '@/server/schemas/plan';
import { upsertPlan, getPlanByScanId, getLatestPlanForUser } from '@/server/repositories/plans';
import { requireUserId } from '@/server/session';
import { ApiError } from '@/server/errors';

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
    const plan = await getLatestPlanForUser(userId);
    return jsonOk({ plan });
  }

  if (!uuidSchema.safeParse(scanId).success) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Parameter scan_id wajib berupa UUID yang valid.');
  }

  const plan = await getPlanByScanId(userId, scanId);
  return jsonOk({ plan });
});
