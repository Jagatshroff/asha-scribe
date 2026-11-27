import Link from 'next/link';
import { FollowUpRow } from '@/components/FollowUpRow.tsx';
import { Icon } from '@/components/Icon.tsx';
import { StatCard } from '@/components/StatCard.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { workerDashboard } from '@/lib/server/queries.ts';
import { formatLong, todayInIndia } from '@/lib/core/dates.ts';
import { VISIT_TYPE_LABELS } from '@/lib/core/visit-types.ts';

export default async function DashboardPage() {
  const user = await requireRole('asha_worker');
  const d = await workerDashboard();
  const today = todayInIndia();
  const firstName = user.fullName.split(' ')[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">{formatLong(today)}</p>
          <h1 className="text-3xl font-bold">Hello, {firstName}</h1>
        </div>
        <Link href="/visits/new" className="btn btn-primary min-h-[56px] px-6 text-lg">
          <Icon name="mic" size={26} /> Record a visit
        </Link>
      </div>

      <section aria-label="Today at a glance" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Visits today" value={d.visitsToday} href="/summary" tone="ok" />
        <StatCard label="Follow-ups to do" value={d.pending} href="/follow-ups" tone="warn" />
        <StatCard label="Overdue" value={d.overdue} href="/follow-ups?status=overdue" tone="danger" />
        <StatCard label="All visits" value={d.totalVisits} href="/visits" hint={`${d.completedToday} task${d.completedToday === 1 ? '' : 's'} done today`} />
      </section>

      {d.overdueItems.length > 0 && (
        <section aria-labelledby="overdue-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="overdue-heading" className="flex items-center gap-2 text-xl font-bold text-danger">
              <Icon name="alert" /> Overdue
            </h2>
            {d.overdue > d.overdueItems.length && (
              <Link href="/follow-ups?status=overdue" className="font-semibold text-brand-strong underline">
                See all {d.overdue}
              </Link>
            )}
          </div>
          <ul className="space-y-3">
            {d.overdueItems.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage showPatient />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="upcoming-heading" className="text-xl font-bold">
            Coming up in the next 7 days
          </h2>
          <Link href="/follow-ups" className="font-semibold text-brand-strong underline">
            All follow-ups
          </Link>
        </div>
        {d.upcoming.length === 0 ? (
          <p className="card text-muted">No follow-ups due in the next 7 days. Tasks you add when saving a visit appear here.</p>
        ) : (
          <ul className="space-y-3">
            {d.upcoming.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage showPatient />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recent-heading" className="space-y-3">
        <h2 id="recent-heading" className="text-xl font-bold">
          Recent visits
        </h2>
        {d.recentVisits.length === 0 ? (
          <div className="card text-center">
            <p className="font-semibold">No visits yet.</p>
            <p className="mt-1 text-muted">Tap “Record a visit” and describe a household visit in your own words.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {d.recentVisits.map((v) => (
              <li key={v.id}>
                <Link href={`/visits/${v.id}`} className="card flex flex-wrap items-center gap-3 py-3 hover:border-brand">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{v.patientName}</p>
                    <p className="text-sm text-muted">
                      {formatLong(v.visitDate)} · {VISIT_TYPE_LABELS[v.visitType]}
                    </p>
                  </div>
                  {v.pendingFollowUps > 0 && <span className="pill pill-pending">{v.pendingFollowUps} open</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
