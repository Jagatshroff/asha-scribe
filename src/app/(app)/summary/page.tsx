import Link from 'next/link';
import { FollowUpRow } from '@/components/FollowUpRow.tsx';
import { StatCard } from '@/components/StatCard.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { dailySummary } from '@/lib/server/queries.ts';
import { addDays, formatLong, isCalendarDate, todayInIndia } from '@/lib/core/dates.ts';
import { VISIT_TYPE_LABELS } from '@/lib/core/visit-types.ts';

export default async function SummaryPage(props: PageProps<'/summary'>) {
  await requireRole('asha_worker');
  const sp = await props.searchParams;
  const today = todayInIndia();
  const asked = typeof sp.date === 'string' ? sp.date : '';
  // A summary is for today or a past day; anything else falls back to today.
  const date = isCalendarDate(asked) && asked <= today ? asked : today;
  const s = await dailySummary(date);
  const isToday = date === today;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{isToday ? 'Today’s summary' : 'Daily summary'}</h1>
          <p className="text-muted">{formatLong(date)}</p>
        </div>
        <form method="get" className="flex items-end gap-2">
          <div>
            <label htmlFor="date" className="field-label text-sm">
              Show another day
            </label>
            <input id="date" name="date" type="date" className="input" defaultValue={date} max={today} />
          </div>
          <button type="submit" className="btn btn-secondary">
            Show
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href={`/summary?date=${addDays(date, -1)}`} className="btn btn-secondary">
          ← Previous day
        </Link>
        {!isToday && (
          <Link href={date === addDays(today, -1) ? '/summary' : `/summary?date=${addDays(date, 1)}`} className="btn btn-secondary">
            Next day →
          </Link>
        )}
      </div>

      <section aria-label="Summary numbers" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Visits" value={s.visits.length} tone="ok" />
        <StatCard label="Follow-ups done" value={s.completed.length} tone="ok" />
        <StatCard label="Still to do (now)" value={s.pendingNow} href="/follow-ups" tone="warn" />
        <StatCard label="Overdue (now)" value={s.overdue.length} href="/follow-ups?status=overdue" tone="danger" />
      </section>

      <section aria-labelledby="visits-heading" className="space-y-3">
        <h2 id="visits-heading" className="text-xl font-bold">
          Visits {isToday ? 'today' : 'on this day'}
        </h2>
        {s.visits.length === 0 ? (
          <p className="card text-muted">
            No visits recorded {isToday ? 'yet today' : 'on this day'}.{' '}
            {isToday && (
              <Link href="/visits/new" className="font-semibold text-brand-strong underline">
                Record a visit
              </Link>
            )}
          </p>
        ) : (
          <ul className="space-y-2">
            {s.visits.map((v) => (
              <li key={v.id}>
                <Link href={`/visits/${v.id}`} className="card flex flex-wrap items-center gap-3 py-3 hover:border-brand">
                  <p className="min-w-0 flex-1 font-bold">{v.patientName}</p>
                  <span className="text-sm text-muted">{VISIT_TYPE_LABELS[v.visitType]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="done-heading" className="space-y-3">
        <h2 id="done-heading" className="text-xl font-bold">
          Follow-ups completed
        </h2>
        {s.completed.length === 0 ? (
          <p className="card text-muted">No follow-ups were marked done {isToday ? 'yet today' : 'on this day'}.</p>
        ) : (
          <ul className="space-y-3">
            {s.completed.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage showPatient />
            ))}
          </ul>
        )}
      </section>

      {s.overdue.length > 0 && (
        <section aria-labelledby="od-heading" className="space-y-3">
          <h2 id="od-heading" className="text-xl font-bold text-danger">
            Important: overdue
          </h2>
          <ul className="space-y-3">
            {s.overdue.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage showPatient />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="up-heading" className="space-y-3">
        <h2 id="up-heading" className="text-xl font-bold">
          Coming up in the following 7 days
        </h2>
        {s.upcoming.length === 0 ? (
          <p className="card text-muted">Nothing due in the 7 days after this date.</p>
        ) : (
          <ul className="space-y-3">
            {s.upcoming.map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage showPatient />
            ))}
          </ul>
        )}
      </section>

      <p className="text-sm text-muted">
        Reminders are shown inside ASHA Scribe. It does not send SMS, WhatsApp or push notifications.
      </p>
    </div>
  );
}
