import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FollowUpRow } from '@/components/FollowUpRow.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { supervisorWorker } from '@/lib/server/queries.ts';
import { formatLong, todayInIndia } from '@/lib/core/dates.ts';
import { VISIT_TYPE_LABELS } from '@/lib/core/visit-types.ts';

export default async function SupervisorWorkerPage(props: PageProps<'/supervisor/[workerId]'>) {
  await requireRole('supervisor');
  const { workerId } = await props.params;
  // Row level security returns nothing for a worker not assigned to this supervisor.
  const data = await supervisorWorker(workerId);
  if (!data) notFound();
  const today = todayInIndia();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/supervisor" className="text-sm font-semibold text-brand-strong underline">
          All workers
        </Link>
        <h1 className="mt-2 text-3xl font-bold">{data.worker.fullName}</h1>
        <p className="text-muted">View only. Only the worker can change these records.</p>
      </div>

      <section aria-labelledby="open-heading" className="space-y-3">
        <h2 id="open-heading" className="text-xl font-bold">
          Open follow-ups ({data.pending.length})
        </h2>
        {data.pending.length === 0 ? (
          <p className="card text-muted">No open follow-ups.</p>
        ) : (
          <ul className="space-y-3">
            {data.pending.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage={false} showPatient />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="visits-heading" className="space-y-3">
        <h2 id="visits-heading" className="text-xl font-bold">
          Visits ({data.visits.length})
        </h2>
        {data.visits.length === 0 ? (
          <p className="card text-muted">This worker has not recorded a visit yet.</p>
        ) : (
          <ul className="space-y-2">
            {data.visits.map((v) => (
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
