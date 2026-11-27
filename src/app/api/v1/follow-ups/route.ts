import type { NextRequest } from 'next/server';
import { apiUser, json, preflight } from '@/lib/server/api.ts';
import { withDue } from '@/lib/server/api-views.ts';
import { listFollowUps, type FollowUpFilter } from '@/lib/server/queries.ts';
import { todayInIndia } from '@/lib/core/dates.ts';

export const OPTIONS = preflight;

const FILTERS: FollowUpFilter[] = ['pending', 'overdue', 'completed', 'all'];

export async function GET(req: NextRequest) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const asked = req.nextUrl.searchParams.get('status') as FollowUpFilter | null;
  const status = asked && FILTERS.includes(asked) ? asked : 'pending';
  const today = todayInIndia();
  const items = (await listFollowUps(status)).map((f) => withDue(f, today));
  return json(req, { status, followUps: items });
}
