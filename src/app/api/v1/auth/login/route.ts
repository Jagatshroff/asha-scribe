import type { NextRequest } from 'next/server';
import { fail, json, preflight, readJson } from '@/lib/server/api.ts';
import { withSession } from '@/lib/server/db.ts';
import { hashToken, newSessionToken, sessionTtlHours } from '@/lib/server/session.ts';
import { loginSchema } from '@/lib/core/auth-schemas.ts';
import { RateLimiter } from '@/lib/core/rate-limit.ts';

const perEmail = new RateLimiter(5, 15 * 60_000);
const perClient = new RateLimiter(20, 15 * 60_000);

export const OPTIONS = preflight;

// Signs in and returns a session token for the app to store securely. The
// database keeps only the token's SHA-256, as for the web app's cookie.
export async function POST(req: NextRequest) {
  const parsed = loginSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(req, 400, 'Enter your email and password.');
  const { email, password } = parsed.data;

  const ip = (req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local').trim();
  if (!perEmail.attempt(`e:${email}`) || !perClient.attempt(`c:${ip}`)) {
    return fail(req, 429, 'Too many sign-in attempts. Try again in 15 minutes.');
  }

  const token = newSessionToken();
  const tokenHash = hashToken(token);
  try {
    const result = await withSession(null, async (db) => {
      const r = await db.query<{ id: string | null }>('select auth_login($1, $2, $3, $4) as id', [
        email,
        password,
        tokenHash,
        sessionTtlHours(),
      ]);
      if (!r.rows[0]?.id) return null;
      await db.query("select set_config('app.session', $1, true)", [tokenHash.toString('hex')]);
      const u = await db.query<{ id: string; email: string; full_name: string; role: string; preferred_language: string }>(
        'select id, email, full_name, role, preferred_language from users where id = app_current_user_id()',
      );
      return u.rows[0] ?? null;
    });
    if (!result) return fail(req, 401, 'The email or password is incorrect.');
    perEmail.reset(`e:${email}`);
    return json(req, {
      token,
      expiresInHours: sessionTtlHours(),
      user: { id: result.id, email: result.email, fullName: result.full_name, role: result.role, language: result.preferred_language },
    });
  } catch {
    return fail(req, 503, 'Sign-in is unavailable right now. Try again.');
  }
}
