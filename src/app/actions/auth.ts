'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { classifyDbError, withSession } from '@/lib/server/db.ts';
import {
  clearSessionCookie,
  currentTokenHashHex,
  hashToken,
  newSessionToken,
  sessionTtlHours,
  setSessionCookie,
} from '@/lib/server/session.ts';
import { fieldErrors, loginSchema, signupSchema, type FieldErrors } from '@/lib/core/auth-schemas.ts';
import { RateLimiter } from '@/lib/core/rate-limit.ts';
import { clientKeyFrom, loginGuard, trustProxy } from '@/lib/core/login-guard.ts';
import { homePathFor, isRole } from '@/lib/core/roles.ts';

export type AuthFormState = {
  errors?: FieldErrors;
  message?: string;
  values?: Record<string, string>;
};

// 5 attempts per email and 20 per client address, each per 15 minutes.
// Sign-ups per device; without a trusted proxy all clients share one key.
const signups = new RateLimiter(20, 15 * 60_000);
const sharedSignups = new RateLimiter(100, 15 * 60_000);

async function clientKey(): Promise<string> {
  const h = await headers();
  return clientKeyFrom((n) => h.get(n), trustProxy());
}

function safeNext(value: FormDataEntryValue | null): string | null {
  // Only same-site relative paths, so the login form cannot become an open redirect.
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

// Creates the session and reads the user's role in one transaction. The new
// cookie only exists on the outgoing response, so the role cannot be read
// back from the incoming request afterwards.
async function startSession(email: string, password: string): Promise<{ role: string | null } | null> {
  const token = newSessionToken();
  const tokenHash = hashToken(token);
  const result = await withSession(null, async (db) => {
    const r = await db.query<{ id: string | null }>(
      'select auth_login($1, $2, $3, $4) as id',
      [email, password, tokenHash, sessionTtlHours()],
    );
    if (!r.rows[0]?.id) return null;
    await db.query("select set_config('app.session', $1, true)", [tokenHash.toString('hex')]);
    const role = await db.query<{ role: string | null }>('select app_current_role() as role');
    return { role: role.rows[0]?.role ?? null };
  });
  if (!result) return null;
  await setSessionCookie(token);
  return result;
}

export async function logIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { email: String(formData.get('email') ?? ''), password: String(formData.get('password') ?? '') };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: { email: raw.email } };

  const { email, password } = parsed.data;
  const ip = await clientKey();
  const wait = loginGuard.check(email, ip);
  if (wait > 0) {
    return {
      message: `Too many sign-in attempts. Try again in ${Math.ceil(wait / 60)} minute(s).`,
      values: { email },
    };
  }

  let session: { role: string | null } | null;
  try {
    session = await startSession(email, password);
  } catch {
    return { message: 'Sign-in is unavailable right now. Check your connection and try again.', values: { email } };
  }
  if (!session) {
    // One message for wrong email and wrong password, so accounts cannot be probed.
    return { message: 'The email or password is incorrect.', values: { email } };
  }
  loginGuard.succeeded(email, ip);

  const next = safeNext(formData.get('next'));
  redirect(next ?? (isRole(session.role) ? homePathFor(session.role) : '/dashboard'));
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    fullName: String(formData.get('fullName') ?? ''),
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
    language: String(formData.get('language') ?? 'en-IN'),
  };
  const keep = { fullName: raw.fullName, email: raw.email, language: raw.language };
  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: keep };

  const ip = await clientKey();
  if (!(ip === 'direct' ? sharedSignups : signups).attempt(ip)) {
    return { message: 'Too many attempts from this device. Try again later.', values: keep };
  }

  const { fullName, email, password, language } = parsed.data;
  try {
    // auth_register always creates an ASHA worker; the role is not an input.
    await withSession(null, (db) =>
      db.query('select auth_register($1, $2, $3, $4)', [email, fullName, password, language]),
    );
  } catch (error) {
    if (classifyDbError(error).code === 'email_taken') {
      return { errors: { email: 'An account with this email already exists. Sign in instead.' }, values: keep };
    }
    return { message: 'The account could not be created. Try again.', values: keep };
  }

  try {
    if (!(await startSession(email, password))) {
      return { message: 'Your account was created. Sign in to continue.', values: keep };
    }
  } catch {
    return { message: 'Your account was created, but sign-in failed. Sign in to continue.', values: keep };
  }
  redirect('/dashboard');
}

export async function logOut(): Promise<void> {
  const tokenHex = await currentTokenHashHex();
  if (tokenHex) {
    await withSession(null, (db) =>
      db.query('select auth_logout($1)', [Buffer.from(tokenHex, 'hex')]),
    ).catch(() => {});
  }
  await clearSessionCookie();
  redirect('/login?reason=signed_out');
}
