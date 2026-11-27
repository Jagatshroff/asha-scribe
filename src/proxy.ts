import { NextResponse, type NextRequest } from 'next/server';

// Optimistic check only: a request with no session cookie is sent to the
// login page. Whether the cookie is valid, and what the user may do, is
// decided in the data access layer and again by database row level security.
// /api/v1 authenticates every request itself with a bearer token.
const PUBLIC_PATHS = ['/login', '/signup', '/auth/expired', '/privacy', '/api/v1'];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }
  if (!request.cookies.has('asha_session')) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    if (pathname !== '/') url.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip framework assets and static files so styles and scripts always load.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp|txt)$).*)'],
};
