import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { withSession } from './db.ts';
import { auth } from '@clerk/nextjs/server';
import { currentTokenHashHex } from './session.ts';
import { isRole, type Role } from '../core/roles.ts';
import type { Language } from '../core/languages.ts';

// The only user fields that leave the server. No password hash, ever: the
// database role cannot read that column at all.
export type CurrentUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  language: Language;
};

// Resolves the signed-in user. Clerk verifies the session; the database maps
// it to an account, and refuses expired or revoked
// sessions and deactivated accounts. Memoized for one render pass.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const tokenHex = await currentTokenHashHex();
  if (!tokenHex) return null;
  const row = await withSession(tokenHex, async (db) => {
    const r = await db.query<{
      id: string;
      email: string;
      full_name: string;
      role: string;
      preferred_language: Language;
    }>(
      `select id, email, full_name, role, preferred_language
         from users where id = app_current_user_id()`,
    );
    return r.rows[0] ?? null;
  });
  if (!row || !isRole(row.role)) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    language: row.preferred_language,
  };
});

// For pages. Signed in with Clerk but no active account here (deactivated,
// deleted, or sign-up closed): a page that explains, not a redirect loop.
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (user) return user;
  const { userId } = await auth();
  redirect(userId ? '/account-unavailable' : '/login');
}

export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect('/forbidden');
  return user;
}

// For Server Actions: returns null instead of redirecting, so the action can
// answer with a clear error the form can show.
export async function userForAction(...roles: Role[]): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (roles.length > 0 && !roles.includes(user.role)) return null;
  return user;
}

// Runs database work as the signed-in user. Row level security applies.
export async function asUser<T>(fn: Parameters<typeof withSession<T>>[1]): Promise<T> {
  return withSession(await currentTokenHashHex(), fn);
}
