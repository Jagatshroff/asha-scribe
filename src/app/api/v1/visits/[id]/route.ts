import type { NextRequest } from 'next/server';
import { apiUser, fail, json, preflight } from '@/lib/server/api.ts';
import { withDue } from '@/lib/server/api-views.ts';
import { getVisit } from '@/lib/server/queries.ts';
import { todayInIndia } from '@/lib/core/dates.ts';

export const OPTIONS = preflight;

export async function GET(req: NextRequest, ctx: RouteContext<'/api/v1/visits/[id]'>) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const { id } = await ctx.params;
  // Row level security returns nothing for another worker's visit.
  const visit = await getVisit(id);
  if (!visit) return fail(req, 404, 'Visit not found.');
  const today = todayInIndia();
  return json(req, { visit: { ...visit, followUps: visit.followUps.map((f) => withDue(f, today)) } });
}
