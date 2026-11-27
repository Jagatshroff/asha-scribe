import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';

export const SESSION_COOKIE = 'asha_session';

export function sessionTtlHours(): number {
  const n = Number(process.env.SESSION_TTL_HOURS ?? 12);
  return Number.isInteger(n) && n >= 1 && n <= 168 ? n : 12;
}

// 256-bit random token for the cookie. The database stores only its SHA-256.
export function newSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): Buffer {
  return createHash('sha256').update(token, 'utf8').digest();
}

// The session token from `Authorization: Bearer` (the phone app), or null.
export async function bearerToken(): Promise<string | null> {
  const auth = (await headers()).get('authorization');
  const m = auth ? /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(auth) : null;
  return m?.[1] ?? null;
}

// The hex form the database expects in app.session, or null for no session.
// A bearer token (phone app) takes precedence over the cookie (web app); both
// map to the same database session rows and row level security.
export async function currentTokenHashHex(): Promise<string | null> {
  const token = (await bearerToken()) ?? (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  return hashToken(token).toString('hex');
}

// Call only from a Server Action or Route Handler.
export async function setSessionCookie(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // Browsers drop Secure cookies on plain http (except localhost), so a
    // deployment served over http must set COOKIE_SECURE=false to sign in.
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: sessionTtlHours() * 3600,
  });
}

// Call only from a Server Action or Route Handler.
export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
