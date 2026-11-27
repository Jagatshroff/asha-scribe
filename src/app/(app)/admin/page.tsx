import { StatCard } from '@/components/StatCard.tsx';
import { requireRole } from '@/lib/server/dal.ts';
import { adminOverview } from '@/lib/server/queries.ts';
import { ROLE_LABELS } from '@/lib/core/roles.ts';
import { AssignmentControls, UserControls } from './AdminControls.tsx';

const stamp = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(iso));

export default async function AdminPage() {
  const me = await requireRole('admin');
  const o = await adminOverview();
  const supervisors = o.users.filter((u) => u.role === 'supervisor' && u.isActive);
  const workers = o.users.filter((u) => u.role === 'asha_worker' && u.isActive);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Administration</h1>
        <p className="text-muted">
          Manage accounts, access levels and supervisor assignments. Administrators see counts only, not the contents of
          visit records.
        </p>
      </div>

      <section aria-label="System totals" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="ASHA workers" value={o.stats.workers} />
        <StatCard label="Supervisors" value={o.stats.supervisors} />
        <StatCard label="Visit records" value={o.stats.totalVisits} tone="ok" />
        <StatCard label="Open follow-ups" value={o.stats.pendingFollowUps} tone="warn" hint={`${o.stats.completedFollowUps} done`} />
      </section>

      <section className="card space-y-4" aria-labelledby="assign-heading">
        <div>
          <h2 id="assign-heading" className="text-xl font-bold">
            Supervisor assignments
          </h2>
          <p className="field-hint">A supervisor can view only the workers assigned here.</p>
        </div>
        <AssignmentControls
          supervisors={supervisors.map((u) => ({ id: u.id, fullName: u.fullName }))}
          workers={workers.map((u) => ({ id: u.id, fullName: u.fullName }))}
          assignments={o.assignments}
        />
      </section>

      <section className="space-y-3" aria-labelledby="users-heading">
        <h2 id="users-heading" className="text-xl font-bold">
          Accounts ({o.users.length})
        </h2>
        <ul className="space-y-3">
          {o.users.map((u) => (
            <li key={u.id} className={`card ${u.isActive ? '' : 'opacity-75'}`}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <p className="font-bold">{u.fullName}</p>
                <span className="pill pill-neutral">{ROLE_LABELS[u.role]}</span>
                {!u.isActive && <span className="pill pill-overdue">Deactivated</span>}
                <span className="w-full break-all text-sm text-muted sm:ml-auto sm:w-auto">{u.email}</span>
              </div>
              <UserControls userId={u.id} name={u.fullName} role={u.role} isActive={u.isActive} isSelf={u.id === me.id} />
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-3" aria-labelledby="audit-heading">
        <div>
          <h2 id="audit-heading" className="text-xl font-bold">
            Recent activity
          </h2>
          <p className="field-hint">Sign-ins and record changes. Only actions and record ids are logged, never patient details.</p>
        </div>
        {o.audit.length === 0 ? (
          <p className="text-muted">No activity yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="py-2 pr-4">When</th>
                  <th className="py-2 pr-4">Who</th>
                  <th className="py-2">What</th>
                </tr>
              </thead>
              <tbody>
                {o.audit.map((a) => (
                  <tr key={a.id} className="border-b border-line last:border-0">
                    <td className="py-2 pr-4 whitespace-nowrap">{stamp(a.createdAt)}</td>
                    <td className="py-2 pr-4">{a.actorName ?? 'Unknown or signed out'}</td>
                    <td className="py-2 font-mono">{a.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
