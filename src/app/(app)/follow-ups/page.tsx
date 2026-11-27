import Link from 'next/link';
import { FollowUpRow } from '@/components/FollowUpRow.tsx';
import { Icon } from '@/components/Icon.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { listFollowUps, type FollowUpFilter } from '@/lib/server/queries.ts';
import { todayInIndia } from '@/lib/core/dates.ts';

const TABS: Array<{ key: FollowUpFilter; label: string; empty: string }> = [
  { key: 'pending', label: 'To do', empty: 'Nothing to do. Follow-ups from your visits appear here.' },
  { key: 'overdue', label: 'Overdue', empty: 'Nothing is overdue.' },
  { key: 'completed', label: 'Done', empty: 'No follow-ups marked done yet.' },
  { key: 'all', label: 'All', empty: 'No follow-ups yet. They are created when you save a visit.' },
];

export default async function FollowUpsPage(props: PageProps<'/follow-ups'>) {
  await requireRole('asha_worker');
  const sp = await props.searchParams;
  const tab = TABS.find((t) => t.key === sp.status) ?? TABS[0]!;
  const items = await listFollowUps(tab.key);
  const today = todayInIndia();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Follow-ups</h1>
        <p className="text-muted">Tasks from your visits. Overdue tasks are shown first in red.</p>
      </div>

      <nav aria-label="Filter follow-ups" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === 'pending' ? '/follow-ups' : `/follow-ups?status=${t.key}`}
            aria-current={t.key === tab.key ? 'page' : undefined}
            className={`btn ${t.key === tab.key ? 'btn-primary' : 'btn-secondary'}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <div className="card text-center">
          <p className="font-semibold">{tab.empty}</p>
          <Link href="/visits/new" className="btn btn-primary mt-4">
            <Icon name="mic" /> Record a visit
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {[...items]
            .sort((a, b) => Number(b.overdue) - Number(a.overdue))
            .map((f) => (
              <FollowUpRow key={f.id} item={f} today={today} canManage showPatient />
            ))}
        </ul>
      )}
    </div>
  );
}
