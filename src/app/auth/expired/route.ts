import { NextResponse, type NextRequest } from 'next/server';

// A Server Component cannot delete cookies, so pages that find a stale
// session cookie send the browser here. Clearing the cookie stops the
// proxy from treating the visitor as signed in.
export function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = '/login';
  url.search = '?reason=expired';
  const response = NextResponse.redirect(url);
  response.cookies.delete('asha_session');
  return response;
}
