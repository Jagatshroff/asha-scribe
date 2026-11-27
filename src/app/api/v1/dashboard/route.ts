import type { NextRequest } from 'next/server';
import { apiUser, json, preflight } from '@/lib/server/api.ts';
import { withDue } from '@/lib/server/api-views.ts';
import { workerDashboard } from '@/lib/server/queries.ts';
import { todayInIndia } from '@/lib/core/dates.ts';

export const OPTIONS = preflight;

export async function GET(req: NextRequest) {
  const { res } = await apiUser(req, 'asha_worker');
  if (res) return res;
  const d = await workerDashboard();
  const today = todayInIndia();
  return json(req, {
    today,
    totalVisits: d.totalVisits,
    visitsToday: d.visitsToday,
    pending: d.pending,
    overdue: d.overdue,
    completedToday: d.completedToday,
    upcoming: d.upcoming.map((f) => withDue(f, today)),
    overdueItems: d.overdueItems.map((f) => withDue(f, today)),
    recentVisits: d.recentVisits,
  });
}
