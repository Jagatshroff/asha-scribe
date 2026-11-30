import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest } from 'next/server';
import { clerkConfigured, clerkKeys } from '@/lib/core/clerk-config.ts';

// Clerk verifies the session on every request. This redirect is only a
// convenience for pages: whether the user may see anything is decided again
// in the data access layer and, for data, by database row level security.
// /api/v1 answers 401 itself (JSON, no redirect).
const isPublic = createRouteMatcher(['/login(.*)', '/signup(.*)', '/privacy', '/account-unavailable', '/api/v1(.*)']);

const withClerk = clerkMiddleware(
  async (auth, req) => {
    if (isPublic(req)) return;
    const { userId } = await auth();
    if (!userId) {
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      url.search = '';
      // Clerk validates redirect_url against the app's own origin.
      if (req.nextUrl.pathname !== '/') url.searchParams.set('redirect_url', req.nextUrl.href);
      return NextResponse.redirect(url);
    }
  },
  // Only the publishable key is passed; the SDK reads CLERK_SECRET_KEY from
  // the server environment itself (passing it here would need an encryption key).
  () => ({ publishableKey: clerkKeys().publishableKey }),
);

// Without Clerk keys the app still starts: pages explain what to set, and
// the API answers 503 instead of failing.
function notConfigured(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      {
        error: 'Sign-in is not configured on this server (Clerk key not set).',
      },
      { status: 503 },
    );
  }
  if (req.nextUrl.pathname === '/setup-required' || req.nextUrl.pathname === '/privacy') return NextResponse.next();
  return NextResponse.rewrite(new URL('/setup-required', req.url));
}

export default function proxy(req: NextRequest, ev: Parameters<typeof withClerk>[1]) {
  return clerkConfigured() ? withClerk(req, ev) : notConfigured(req);
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    // Always run for Clerk-specific frontend API routes
    '/__clerk/(.*)',
  ],
};
