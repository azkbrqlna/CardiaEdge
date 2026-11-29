import { assertSameOrigin, jsonOk, parseBody, readJson, withApiErrors } from '@/server/http';
import { patchPlanDaySchema } from '@/server/schemas/plan';
import { markDayCompleted } from '@/server/repositories/plans';
import { requireUserId } from '@/server/session';
import { ApiError } from '@/server/errors';

export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };

export const PATCH = withApiErrors(async (request, context: Context) => {
  assertSameOrigin(request);
  const userId = await requireUserId();
  const { id } = await context.params;

  const body = parseBody(patchPlanDaySchema, await readJson(request));
  const day = await markDayCompleted(userId, id, body.is_completed);

  if (!day) {
    throw new ApiError(404, 'NOT_FOUND', 'Data hari rencana tidak ditemukan.');
  }

  return jsonOk({ day });
});
