import 'server-only';
import { createHash } from 'node:crypto';
import { cache } from 'react';
import { headers } from 'next/headers';
import { auth, currentUser } from '@clerk/nextjs/server';
import { withSession } from './db.ts';

// Clerk is the identity provider. Clerk verifies the session (cookie on the
// web, `Authorization: Bearer <session token>` from the phone app); the
// database then maps it to an internal session row so that row level
// security works exactly as before. See db/migrations/005_clerk_identity.sql.

export function sessionTtlHours(): number {
  const n = Number(process.env.SESSION_TTL_HOURS ?? 12);
  return Number.isInteger(n) && n >= 1 && n <= 168 ? n : 12;
}

// New Clerk users become ASHA workers unless this is set to "false"; then
// only accounts that already exist in the database (imported or created by
// an administrator) can sign in. Sign-up can also be closed in Clerk itself.
const allowSelfSignup = () => process.env.ALLOW_SELF_SIGNUP !== 'false';

export function hashSession(sessionId: string): Buffer {
  return createHash('sha256').update(`clerk:${sessionId}`, 'utf8').digest();
}

// The bearer token the phone app sent, or null. The JSON API requires one,
// so a browser cookie alone can never call it (no CSRF surface).
export async function bearerToken(): Promise<string | null> {
  const value = (await headers()).get('authorization');
  const m = value ? /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(value) : null;
  return m?.[1] ?? null;
}

// The hex form the database expects in app.session, or null for no session.
// Memoized for one request.
export const currentTokenHashHex = cache(async (): Promise<string | null> => {
  const { userId, sessionId } = await auth();
  if (!userId || !sessionId) return null;
  const hash = hashSession(sessionId);

  const live = await withSession(null, (db) =>
    db.query<{ ok: boolean }>('select auth_clerk_resume($1) as ok', [hash]).then((r) => r.rows[0]?.ok === true),
  );
  if (!live) {
    // First request of this Clerk session: link or provision the account.
    // The email comes from Clerk's server-side user record, verified only.
    const u = await currentUser();
    const primary = u?.emailAddresses.find((e) => e.id === u.primaryEmailAddressId);
    const email = primary?.verification?.status === 'verified' ? primary.emailAddress : null;
    const name = [u?.firstName, u?.lastName].filter(Boolean).join(' ');
    const id = await withSession(null, (db) =>
      db
        .query<{ id: string | null }>('select auth_clerk_link($1, $2, $3, $4, $5, $6) as id', [
          userId,
          email,
          name,
          hash,
          sessionTtlHours(),
          allowSelfSignup(),
        ])
        .then((r) => r.rows[0]?.id ?? null),
    );
    if (!id) return null;
  }
  return hash.toString('hex');
});
