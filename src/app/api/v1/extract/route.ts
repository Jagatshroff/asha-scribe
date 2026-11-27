import type { NextRequest } from 'next/server';
import { apiUser, fail, json, preflight, readJson } from '@/lib/server/api.ts';
import { extractDescription } from '@/app/actions/visits.ts';

export const OPTIONS = preflight;

// Same server-side extraction and schema check as the web app.
export async function POST(req: NextRequest) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const r = await extractDescription(await readJson(req));
  if (!r.ok) return fail(req, 422, r.message);
  return json(req, r.data);
}
