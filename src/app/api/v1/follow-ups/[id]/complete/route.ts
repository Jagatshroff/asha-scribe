import type { NextRequest } from 'next/server';
import { apiUser, fail, json, preflight } from '@/lib/server/api.ts';
import { completeFollowUp } from '@/app/actions/records.ts';

export const OPTIONS = preflight;

export async function POST(req: NextRequest, ctx: RouteContext<'/api/v1/follow-ups/[id]/complete'>) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const r = await completeFollowUp((await ctx.params).id);
  return r.ok ? json(req, { ok: true }) : fail(req, 404, r.message);
}
