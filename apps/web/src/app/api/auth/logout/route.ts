import { withApiErrors } from '@/server/http';
import { endSession } from '@/server/session';

export const POST = withApiErrors(async () => {
  await endSession();
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
});
