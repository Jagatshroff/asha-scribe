import type { NextRequest } from 'next/server';
import { apiUser, json, preflight } from '@/lib/server/api.ts';

export const OPTIONS = preflight;

export async function GET(req: NextRequest) {
  const { user, res } = await apiUser(req);
  if (res) return res;
  return json(req, { user });
}
