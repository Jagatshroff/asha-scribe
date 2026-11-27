import Link from 'next/link';
import { StatCard } from '@/components/StatCard.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { supervisorOverview } from '@/lib/server/queries.ts';
import { dueLabel } from '@/lib/core/due.ts';
import { formatLong, todayInIndia } from '@/lib/core/dates.ts';

export default async function SupervisorPage() {
  await requireRole('supervisor');
  const { workers, overdue } = await supervisorOverview();
  const today = todayInIndia();
  const total = (k: 'visitsLast7' | 'pending' | 'overdue') => workers.reduce((n, w) => n + w[k], 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Your workers</h1>
        <p className="text-muted">Only workers assigned to you by an administrator are shown. You can view their records but not change them.</p>
      </div>

      {workers.length === 0 ? (
        <div className="card">
          <p className="font-semibold">No workers are assigned to you yet.</p>
          <p className="mt-1 text-muted">Ask an administrator to assign ASHA workers to your account.</p>
        </div>
      ) : (
        <>
          <section aria-label="Totals" className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="Workers" value={workers.length} />
            <StatCard label="Visits, last 7 days" value={total('visitsLast7')} tone="ok" />
            <StatCard label="Open follow-ups" value={total('pending')} tone="warn" />
            <StatCard label="Overdue" value={total('overdue')} tone="danger" />
          </section>

          {overdue.length > 0 && (
            <section aria-labelledby="od-heading" className="space-y-3">
              <h2 id="od-heading" className="text-xl font-bold text-danger">
                Overdue follow-ups
              </h2>
              <ul className="space-y-2">
                {overdue.map((f) => (
                  <li key={f.id} className="card flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{f.action}</p>
                      <p className="text-sm text-muted">
                        {f.workerName} ·{' '}
                        <Link href={`/visits/${f.visitId}`} className="underline">
                          {f.patientName}
                        </Link>
                      </p>
                    </div>
                    <span className="pill pill-overdue">{dueLabel(f.dueDate, f.status, today).text}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="workers-heading" className="space-y-3">
            <h2 id="workers-heading" className="text-xl font-bold">
              Workers
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
              <table className="w-full min-w-[40rem] text-left">
                <thead className="border-b border-line text-sm text-muted">
                  <tr>
                    <th className="px-4 py-3">Worker</th>
                    <th className="px-4 py-3 text-right">Visits</th>
                    <th className="px-4 py-3 text-right">Last 7 days</th>
                    <th className="px-4 py-3 text-right">Open</th>
                    <th className="px-4 py-3 text-right">Overdue</th>
                    <th className="px-4 py-3">Last visit</th>
                  </tr>
                </thead>
                <tbody className="tabular">
                  {workers.map((w) => (
                    <tr key={w.id} className="border-b border-line last:border-0">
                      <td className="px-4 py-3">
                        <Link href={`/supervisor/${w.id}`} className="font-semibold text-brand-strong underline">
                          {w.fullName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-right">{w.totalVisits}</td>
                      <td className="px-4 py-3 text-right">{w.visitsLast7}</td>
                      <td className="px-4 py-3 text-right">{w.pending}</td>
                      <td className={`px-4 py-3 text-right ${w.overdue > 0 ? 'font-bold text-danger' : ''}`}>{w.overdue}</td>
                      <td className="px-4 py-3">{w.lastVisit ? formatLong(w.lastVisit) : 'None yet'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
