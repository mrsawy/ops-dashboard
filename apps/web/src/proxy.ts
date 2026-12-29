import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'ops_session';

/**
 * Sends visitors without a session cookie to the sign-in page before anything is drawn. A convenience,
 * not a protection: only the API can check the session, and it does so on every call.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const login = new URL('/login', request.url);
  login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = { matcher: ['/dashboard/:path*', '/live/:path*'] };
