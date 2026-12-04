import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE = 'ce_session';
const ALGORITHM = 'HS256';

async function hasValidSession(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret || secret.length < 32) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: [ALGORITHM],
    });
    return typeof payload.sub === 'string' && payload.sub.length > 0;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  if (await hasValidSession(request)) {
    return NextResponse.next();
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/auth';
  const nextPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  loginUrl.search = '';
  loginUrl.searchParams.set('next', nextPath);
  loginUrl.searchParams.set('reason', 'required');
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    '/scan/:path*',
    '/dashboard/:path*',
    '/insights/:path*',
    '/recovery/:path*',
    '/breathe/:path*',
    '/settings/:path*',
    '/onboarding/:path*',
  ],
};
