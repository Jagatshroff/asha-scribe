import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUser, type CurrentUser } from './dal.ts';
import { bearerToken } from './session.ts';
import type { Role } from '../core/roles.ts';

// Helpers for the JSON API used by the phone app (/api/v1).
// Every route except sign-in requires `Authorization: Bearer <token>`. A
// cookie alone is refused, so a web page cannot make a signed-in browser call
// these endpoints (no cross-site request forgery).

// Cross-origin calls are only for testing the app's web build; native apps
// do not send an Origin header. Off unless API_CORS_ORIGINS lists origins.
function allowedOrigin(req: NextRequest): string | null {
  const origin = req.headers.get('origin');
  if (!origin) return null;
  const list = (process.env.API_CORS_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return list.includes(origin) ? origin : null;
}

function withCors(req: NextRequest, res: NextResponse): NextResponse {
  const origin = allowedOrigin(req);
  if (origin) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Vary', 'Origin');
    res.headers.set('Access-Control-Allow-Headers', 'authorization, content-type');
    res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.headers.set('Access-Control-Max-Age', '600');
  }
  res.headers.set('Cache-Control', 'no-store');
  return res;
}

export function json(req: NextRequest, data: unknown, status = 200): NextResponse {
  return withCors(req, NextResponse.json(data, { status }));
}

export function fail(req: NextRequest, status: number, message: string, fieldErrors?: Record<string, string>): NextResponse {
  return json(req, { error: message, ...(fieldErrors ? { fieldErrors } : {}) }, status);
}

export function preflight(req: NextRequest): NextResponse {
  return withCors(req, new NextResponse(null, { status: 204 }));
}

// Resolves the bearer token's user, or answers 401/403.
export async function apiUser(
  req: NextRequest,
  ...roles: Role[]
): Promise<{ user: CurrentUser; res?: undefined } | { user?: undefined; res: NextResponse }> {
  if (!(await bearerToken())) return { res: fail(req, 401, 'Sign in again.') };
  const user = await getCurrentUser();
  if (!user) return { res: fail(req, 401, 'Your session has ended. Sign in again.') };
  if (roles.length > 0 && !roles.includes(user.role)) {
    return { res: fail(req, 403, 'This account cannot use this part of the app.') };
  }
  return { user };
}

export async function readJson(req: NextRequest): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
