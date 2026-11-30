import 'server-only';
import { withSession } from './db.ts';
import { currentTokenHashHex } from './session.ts';
import { loginLimiter } from './rate-limit.ts';

export type DeleteResult = { ok: true } | { ok: false; status: number; message: string };

// Deletes the signed-in user's account (see db/migrations/003). The password
// check shares the sign-in attempt limits, so it cannot be used to guess.
export async function deleteOwnAccount(email: string, password: string, client: string): Promise<DeleteResult> {
  const wait = await loginLimiter.check(email, client);
  if (wait > 0) return { ok: false, status: 429, message: `Too many attempts. Try again in ${Math.ceil(wait / 60)} minute(s).` };
  const tokenHash = await currentTokenHashHex();
  if (!tokenHash) return { ok: false, status: 401, message: 'Sign in again.' };
  try {
    await withSession(tokenHash, (db) => db.query('select account_delete_self($1)', [password]));
    return { ok: true };
  } catch (e) {
    const msg = (e as Error).message;
    if (msg.includes('wrong_password')) return { ok: false, status: 403, message: 'That password is not correct.' };
    if (msg.includes('admin_cannot_self_delete'))
      return { ok: false, status: 403, message: 'Administrator accounts are removed by another administrator.' };
    if (msg.includes('not_signed_in')) return { ok: false, status: 401, message: 'Sign in again.' };
    throw e;
  }
}
