import type { NextRequest } from 'next/server';
import { apiUser, fail, json, preflight } from '@/lib/server/api.ts';
import { deleteOwnAccount } from '@/lib/server/account.ts';

export const OPTIONS = preflight;

// Permanently deletes the caller's account. Any signed-in role except admin.
// Needs a recent sign-in (Clerk reverification); otherwise 403 with
// `reverify: true` so the app can ask the person to sign in again.
export async function POST(req: NextRequest) {
  const { res } = await apiUser(req);
  if (res) return res;
  const r = await deleteOwnAccount();
  if (r.ok) return json(req, { deleted: true });
  return r.reverify ? json(req, { error: r.message, reverify: true }, r.status) : fail(req, r.status, r.message);
}
