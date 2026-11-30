import 'server-only';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { withSession } from './db.ts';
import { currentTokenHashHex } from './session.ts';

export type DeleteResult = { ok: true } | { ok: false; status: number; message: string; reverify?: boolean };

// The caller must have proved their identity to Clerk within this window.
export const DELETE_REVERIFY = { level: 'first_factor', afterMinutes: 10 } as const;

// Deletes the signed-in user's account. Order matters: the database first
// anonymises the account and ends its sessions (db/migrations/005), then the
// Clerk user is deleted. If the Clerk call fails, the account is already
// unusable here, and a retry by an administrator only has to delete in Clerk.
export async function deleteOwnAccount(): Promise<DeleteResult> {
  const { has } = await auth();
  if (!has({ reverification: DELETE_REVERIFY })) {
    return { ok: false, status: 403, reverify: true, message: 'For your safety, sign in again, then delete your account.' };
  }
  const tokenHash = await currentTokenHashHex();
  if (!tokenHash) return { ok: false, status: 401, message: 'Sign in again.' };
  let clerkUserId: string | null;
  try {
    clerkUserId = await withSession(tokenHash, (db) =>
      db.query<{ c: string | null }>('select account_delete_clerk() as c').then((r) => r.rows[0]?.c ?? null),
    );
  } catch (e) {
    const msg = (e as Error).message;
    if (msg.includes('admin_cannot_self_delete'))
      return { ok: false, status: 403, message: 'Administrator accounts are removed by another administrator.' };
    if (msg.includes('not_signed_in')) return { ok: false, status: 401, message: 'Sign in again.' };
    throw e;
  }
  if (clerkUserId) await (await clerkClient()).users.deleteUser(clerkUserId);
  return { ok: true };
}
