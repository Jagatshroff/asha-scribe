import type { NextRequest } from 'next/server';
import { apiUser, fail, json, preflight, readJson } from '@/lib/server/api.ts';
import { listVisits } from '@/lib/server/queries.ts';
import { saveVisit } from '@/app/actions/visits.ts';

export const OPTIONS = preflight;

export async function GET(req: NextRequest) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 100);
  return json(req, { visits: await listVisits(q ? { q } : {}) });
}

// Same validation, explicit confirmation and idempotent save as the web app.
export async function POST(req: NextRequest) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const r = await saveVisit(await readJson(req));
  if (!r.ok) return fail(req, 422, r.message, r.fieldErrors);
  return json(req, r.data, r.data.duplicate ? 200 : 201);
}
