'use client';

import { useState, useTransition } from 'react';
import { assignSupervisor, setUserActive, setUserRole, unassignSupervisor, type AdminResult } from '@/app/actions/admin.ts';
import { ROLES, ROLE_LABELS, type Role } from '@/lib/core/roles.ts';

function useAdminAction() {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ tone: 'ok' | 'danger'; text: string } | null>(null);
  const run = (fn: () => Promise<AdminResult>, okText: string) => {
    setMessage(null);
    start(async () => {
      try {
        const r = await fn();
        setMessage(r.ok ? { tone: 'ok', text: okText } : { tone: 'danger', text: r.message });
      } catch {
        setMessage({ tone: 'danger', text: 'Could not reach the server. Try again.' });
      }
    });
  };
  return { pending, message, run };
}

function Feedback({ message }: { message: { tone: 'ok' | 'danger'; text: string } | null }) {
  if (!message) return null;
  return (
    <p className={`mt-2 text-sm font-semibold ${message.tone === 'ok' ? 'text-brand-strong' : 'text-danger'}`} role={message.tone === 'ok' ? 'status' : 'alert'}>
      {message.text}
    </p>
  );
}

export function UserControls({ userId, name, role, isActive, isSelf }: { userId: string; name: string; role: Role; isActive: boolean; isSelf: boolean }) {
  const { pending, message, run } = useAdminAction();
  const [nextRole, setNextRole] = useState<Role>(role);
  const [confirm, setConfirm] = useState<'role' | 'active' | null>(null);

  if (isSelf) return <p className="text-sm text-muted">This is you. Another administrator must change your account.</p>;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor={`role-${userId}`} className="field-label text-sm">
            Access level
          </label>
          <select id={`role-${userId}`} className="input min-w-[11rem]" value={nextRole} onChange={(e) => setNextRole(e.target.value as Role)} disabled={pending}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-secondary" disabled={pending || nextRole === role} onClick={() => setConfirm('role')}>
          Change access
        </button>
        <button type="button" className={`btn ${isActive ? 'btn-danger' : 'btn-secondary'}`} disabled={pending} onClick={() => setConfirm('active')}>
          {isActive ? 'Deactivate' : 'Reactivate'}
        </button>
      </div>

      {confirm === 'role' && (
        <div className="notice notice-warn mt-3" role="alertdialog" aria-label="Confirm access change">
          <p>
            Change {name} from <strong>{ROLE_LABELS[role]}</strong> to <strong>{ROLE_LABELS[nextRole]}</strong>? They will be
            signed out, and assignments that no longer fit are removed.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={pending} onClick={() => { setConfirm(null); run(() => setUserRole(userId, nextRole), 'Access level changed.'); }}>
              Yes, change it
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => { setNextRole(role); setConfirm(null); }}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {confirm === 'active' && (
        <div className="notice notice-warn mt-3" role="alertdialog" aria-label="Confirm account status change">
          <p>{isActive ? `Deactivate ${name}? They are signed out at once and cannot sign in.` : `Reactivate ${name}? They can sign in again.`}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={`btn ${isActive ? 'btn-danger' : 'btn-primary'}`} disabled={pending} onClick={() => { setConfirm(null); run(() => setUserActive(userId, !isActive), isActive ? 'Account deactivated.' : 'Account reactivated.'); }}>
              {isActive ? 'Yes, deactivate' : 'Yes, reactivate'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirm(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      <Feedback message={message} />
    </div>
  );
}

type Person = { id: string; fullName: string };

export function AssignmentControls({
  supervisors,
  workers,
  assignments,
}: {
  supervisors: Person[];
  workers: Person[];
  assignments: Array<{ supervisorId: string; workerId: string }>;
}) {
  const { pending, message, run } = useAdminAction();
  const [sup, setSup] = useState(supervisors[0]?.id ?? '');
  const [worker, setWorker] = useState('');
  const name = (list: Person[], id: string) => list.find((p) => p.id === id)?.fullName ?? 'Unknown';

  if (supervisors.length === 0 || workers.length === 0) {
    return <p className="text-muted">You need at least one supervisor and one ASHA worker to make an assignment.</p>;
  }
  const assignedHere = assignments.filter((a) => a.supervisorId === sup);
  const available = workers.filter((w) => !assignedHere.some((a) => a.workerId === w.id));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="assign-sup" className="field-label text-sm">
            Supervisor
          </label>
          <select id="assign-sup" className="input" value={sup} onChange={(e) => { setSup(e.target.value); setWorker(''); }}>
            {supervisors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="assign-worker" className="field-label text-sm">
            ASHA worker
          </label>
          <select id="assign-worker" className="input" value={worker} onChange={(e) => setWorker(e.target.value)}>
            <option value="">Choose…</option>
            {available.map((w) => (
              <option key={w.id} value={w.id}>
                {w.fullName}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-primary" disabled={pending || !sup || !worker} onClick={() => run(() => assignSupervisor(sup, worker), `${name(workers, worker)} assigned.`)}>
          Assign
        </button>
      </div>
      <div>
        <h3 className="font-semibold">Workers assigned to {name(supervisors, sup)}</h3>
        {assignedHere.length === 0 ? (
          <p className="text-muted">None yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {assignedHere.map((a) => (
              <li key={a.workerId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
                <span>{name(workers, a.workerId)}</span>
                <button type="button" className="btn btn-danger min-h-[44px] text-sm" disabled={pending} onClick={() => run(() => unassignSupervisor(a.supervisorId, a.workerId), 'Assignment removed.')}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Feedback message={message} />
    </div>
  );
}
