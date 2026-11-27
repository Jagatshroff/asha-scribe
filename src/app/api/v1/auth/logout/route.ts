import type { NextRequest } from 'next/server';
import { json, preflight } from '@/lib/server/api.ts';
import { withSession } from '@/lib/server/db.ts';
import { bearerToken, hashToken } from '@/lib/server/session.ts';

export const OPTIONS = preflight;

// Deletes the session in the database, so the token stops working at once.
export async function POST(req: NextRequest) {
  const token = await bearerToken();
  if (token) {
    await withSession(null, (db) => db.query('select auth_logout($1)', [hashToken(token)])).catch(() => {});
  }
  return json(req, { ok: true });
}
