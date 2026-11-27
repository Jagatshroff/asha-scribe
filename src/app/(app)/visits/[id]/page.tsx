import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FollowUpRow } from '@/components/FollowUpRow.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { getVisit } from '@/lib/server/queries.ts';
import { formatLong, todayInIndia } from '@/lib/core/dates.ts';
import { LANGUAGE_LABELS } from '@/lib/core/languages.ts';
import { VISIT_TYPE_LABELS } from '@/lib/core/visit-types.ts';
import { AddFollowUp, VisitActions } from './VisitOwnerControls.tsx';

const stamp = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(iso));

export default async function VisitPage(props: PageProps<'/visits/[id]'>) {
  const user = await requireRole('asha_worker', 'supervisor');
  const { id } = await props.params;
  const sp = await props.searchParams;
  // Row level security returns nothing for a visit this user may not see.
  const visit = await getVisit(id);
  if (!visit) notFound();

  const isOwner = user.role === 'asha_worker' && visit.workerId === user.id;
  const today = todayInIndia();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {sp.saved === '1' && (
        <p className="notice notice-ok" role="status">
          Visit saved{visit.totalFollowUps > 0 ? ` with ${visit.totalFollowUps} follow-up task${visit.totalFollowUps === 1 ? '' : 's'}` : ''}.
        </p>
      )}

      <div>
        <Link href={isOwner ? '/visits' : '/supervisor'} className="text-sm font-semibold text-brand-strong underline">
          {isOwner ? 'All visits' : 'Back to workers'}
        </Link>
        <h1 className="mt-2 text-3xl font-bold">{visit.patientName}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="pill pill-neutral">{VISIT_TYPE_LABELS[visit.visitType]}</span>
          <span className="text-muted">{formatLong(visit.visitDate)}</span>
        </div>
        {!isOwner && <p className="mt-2 text-muted">Recorded by {visit.workerName}. You can view this visit; only the worker can change it.</p>}
      </div>

      <section className="card space-y-3" aria-labelledby="info-heading">
        <h2 id="info-heading" className="text-lg font-bold">
          Information recorded
        </h2>
        {visit.facts.length === 0 ? (
          <p className="text-muted">No details were recorded.</p>
        ) : (
          <dl className="divide-y divide-line">
            {visit.facts.map((f, i) => (
              <div key={`${f.label}-${i}`} className="flex flex-wrap items-start justify-between gap-2 py-2">
                <div className="min-w-0">
                  <dt className="text-sm text-muted">{f.label}</dt>
                  <dd className="font-semibold break-words">{f.value}</dd>
                </div>
                <span className={`pill ${f.basis === 'confirmed' ? 'pill-done' : 'pill-neutral'}`}>
                  {f.basis === 'confirmed' ? 'Confirmed by worker' : 'Reported'}
                </span>
              </div>
            ))}
          </dl>
        )}
        {visit.notes && (
          <div>
            <h3 className="text-sm text-muted">Notes</h3>
            <p className="whitespace-pre-wrap">{visit.notes}</p>
          </div>
        )}
      </section>

      <section className="card space-y-4" aria-labelledby="fu-heading">
        <h2 id="fu-heading" className="text-lg font-bold">
          Follow-up tasks
        </h2>
        {visit.followUps.length === 0 ? (
          <p className="text-muted">No follow-up tasks for this visit.</p>
        ) : (
          <ul className="space-y-3">
            {visit.followUps.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage={isOwner} showPatient={false} visitDate={visit.visitDate} />
            ))}
          </ul>
        )}
        {isOwner && <AddFollowUp visitId={visit.id} visitDate={visit.visitDate} />}
      </section>

      <details className="card">
        <summary className="cursor-pointer font-bold">Original description</summary>
        <p className="mt-3 whitespace-pre-wrap text-muted">{visit.originalTranscript || 'None recorded.'}</p>
        <p className="field-hint mt-2">
          {visit.inputMethod === 'voice' ? 'Spoken' : 'Typed'} in {LANGUAGE_LABELS[visit.language]}. Audio is never stored.
        </p>
      </details>

      <p className="text-sm text-muted">
        Created {stamp(visit.createdAt)}
        {visit.updatedAt !== visit.createdAt && ` · Last changed ${stamp(visit.updatedAt)}`}
      </p>

      {isOwner && <VisitActions visitId={visit.id} patientName={visit.patientName} />}
    </div>
  );
}
