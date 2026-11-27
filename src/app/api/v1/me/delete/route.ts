import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { apiUser, fail, json, preflight, readJson } from '@/lib/server/api.ts';
import { deleteOwnAccount } from '@/lib/server/account.ts';
import { clientKeyFrom, trustProxy } from '@/lib/core/login-guard.ts';

export const OPTIONS = preflight;

const body = z.object({ password: z.string().min(1).max(200) }).strict();

// Permanently deletes the caller's account. Any signed-in role except admin.
export async function POST(req: NextRequest) {
  const { user, res } = await apiUser(req);
  if (res) return res;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return fail(req, 400, 'Enter your password to confirm.');
  const r = await deleteOwnAccount(user.email, parsed.data.password, clientKeyFrom((n) => req.headers.get(n), trustProxy()));
  return r.ok ? json(req, { deleted: true }) : fail(req, r.status, r.message);
}
