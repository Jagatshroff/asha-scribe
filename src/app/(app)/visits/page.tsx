import Link from 'next/link';
import { Icon } from '@/components/Icon.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { listVisits, type VisitFilters } from '@/lib/server/queries.ts';
import { formatLong, isCalendarDate } from '@/lib/core/dates.ts';
import { isVisitType, VISIT_TYPES, VISIT_TYPE_LABELS } from '@/lib/core/visit-types.ts';

const str = (v: string | string[] | undefined) => (typeof v === 'string' ? v.trim() : '');

export default async function VisitsPage(props: PageProps<'/visits'>) {
  await requireRole('asha_worker');
  const sp = await props.searchParams;

  // Unknown or malformed filter values are ignored, not trusted.
  const filters: VisitFilters = {};
  const q = str(sp.q).slice(0, 100);
  if (q) filters.q = q;
  if (isCalendarDate(str(sp.from))) filters.from = str(sp.from);
  if (isCalendarDate(str(sp.to))) filters.to = str(sp.to);
  if (isVisitType(str(sp.type))) filters.type = str(sp.type) as VisitFilters['type'];
  if (str(sp.status) === 'open' || str(sp.status) === 'closed') filters.status = str(sp.status) as 'open' | 'closed';
  const filtering = Object.keys(filters).length > 0;

  const visits = await listVisits(filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Visits</h1>
          <p className="text-muted">Every visit you have recorded.</p>
        </div>
        <Link href="/visits/new" className="btn btn-primary">
          <Icon name="mic" /> Record a visit
        </Link>
      </div>

      {sp.deleted === '1' && (
        <p className="notice notice-ok" role="status">
          The visit and its follow-up tasks were deleted.
        </p>
      )}

      <form method="get" className="card grid gap-4 md:grid-cols-6" role="search" aria-label="Filter visits">
        <div className="md:col-span-6">
          <label htmlFor="q" className="field-label">
            Search
          </label>
          <input id="q" name="q" className="input" defaultValue={q} placeholder="Patient name or words from the notes" maxLength={100} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="from" className="field-label">
            From
          </label>
          <input id="from" name="from" type="date" className="input" defaultValue={filters.from} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="to" className="field-label">
            To
          </label>
          <input id="to" name="to" type="date" className="input" defaultValue={filters.to} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="type" className="field-label">
            Type
          </label>
          <select id="type" name="type" className="input" defaultValue={filters.type ?? ''}>
            <option value="">All types</option>
            {VISIT_TYPES.map((t) => (
              <option key={t} value={t}>
                {VISIT_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label htmlFor="status" className="field-label">
            Follow-ups
          </label>
          <select id="status" name="status" className="input" defaultValue={filters.status ?? ''}>
            <option value="">Any</option>
            <option value="open">Has open follow-ups</option>
            <option value="closed">No open follow-ups</option>
          </select>
        </div>
        <div className="flex items-end gap-2 md:col-span-3">
          <button type="submit" className="btn btn-primary flex-1">
            <Icon name="search" /> Apply
          </button>
          {filtering && (
            <Link href="/visits" className="btn btn-secondary flex-1">
              Clear
            </Link>
          )}
        </div>
      </form>

      <p className="text-sm text-muted" role="status">
        {visits.length === 0 ? 'No visits' : `${visits.length} visit${visits.length === 1 ? '' : 's'}`}
        {filtering ? ' match these filters.' : '.'}
      </p>

      {visits.length === 0 ? (
        <div className="card text-center">
          <p className="font-semibold">{filtering ? 'Nothing matches these filters.' : 'You have not recorded a visit yet.'}</p>
          <p className="mt-1 text-muted">
            {filtering ? 'Try fewer filters, or clear them.' : 'Record your first visit by speaking or typing what happened.'}
          </p>
          {!filtering && (
            <Link href="/visits/new" className="btn btn-primary mt-4">
              <Icon name="mic" /> Record a visit
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {visits.map((v) => (
            <li key={v.id}>
              <Link href={`/visits/${v.id}`} className="card flex flex-wrap items-center gap-3 hover:border-brand">
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold">{v.patientName}</p>
                  <p className="text-muted">
                    {formatLong(v.visitDate)} · {VISIT_TYPE_LABELS[v.visitType]}
                  </p>
                </div>
                {v.pendingFollowUps > 0 ? (
                  <span className="pill pill-pending">
                    {v.pendingFollowUps} open follow-up{v.pendingFollowUps === 1 ? '' : 's'}
                  </span>
                ) : v.totalFollowUps > 0 ? (
                  <span className="pill pill-done">Follow-ups done</span>
                ) : (
                  <span className="pill pill-neutral">No follow-ups</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
