'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { completeFollowUp, deleteFollowUp, reopenFollowUp, updateFollowUp } from '@/app/actions/records.ts';
import { dueLabel } from '@/lib/core/due.ts';
import type { CalendarDate } from '@/lib/core/dates.ts';
import { Icon } from './Icon.tsx';
import { showToast } from './Toast.tsx';

export type FollowUpView = {
  id: string;
  visitId: string;
  patientName: string;
  action: string;
  dueDate: CalendarDate | null;
  status: 'pending' | 'completed';
};

const TONE_CLASS = { overdue: 'pill-overdue', pending: 'pill-pending', done: 'pill-done', neutral: 'pill-neutral' } as const;

// One follow-up task. Owners can complete, reopen, edit or delete it;
// everyone else sees it read-only.
export function FollowUpRow({
  item,
  today,
  canManage,
  showPatient,
  visitDate,
}: {
  item: FollowUpView;
  today: CalendarDate;
  canManage: boolean;
  showPatient: boolean;
  visitDate?: CalendarDate;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'edit' | 'confirm-delete'>('view');
  const [action, setAction] = useState(item.action);
  const [due, setDue] = useState(item.dueDate ?? '');
  const label = dueLabel(item.dueDate, item.status, today);
  const done = item.status === 'completed';

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>, after?: () => void) => {
    setError(null);
    start(async () => {
      try {
        const r = await fn();
        if (!r.ok) setError(r.message ?? 'Something went wrong. Try again.');
        else after?.();
      } catch {
        setError('Could not reach the server. Check your connection and try again.');
      }
    });
  };

  return (
    <li className={`rounded-xl border p-4 ${label.tone === 'overdue' ? 'border-[#f1b7b1] bg-danger-soft/40' : 'border-line bg-surface'}`}>
      {mode === 'edit' ? (
        <div className="space-y-3">
          <div>
            <label htmlFor={`a-${item.id}`} className="field-label text-sm">
              Task
            </label>
            <input
              id={`a-${item.id}`}
              className="input"
              value={action}
              maxLength={300}
              onChange={(e) => setAction(e.target.value)}
              aria-invalid={!action.trim() ? true : undefined}
              aria-describedby={!action.trim() ? `a-${item.id}-err` : undefined}
            />
            {!action.trim() && (
              <p id={`a-${item.id}-err`} className="field-error">
                Write what the task is.
              </p>
            )}
          </div>
          <div>
            <label htmlFor={`d-${item.id}`} className="field-label text-sm">
              Due date (optional)
            </label>
            <input id={`d-${item.id}`} type="date" className="input sm:max-w-xs" value={due} min={visitDate} onChange={(e) => setDue(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              disabled={pending || !action.trim()}
              onClick={() => run(() => updateFollowUp(item.id, { action, dueDate: due || null }), () => setMode('view'))}
            >
              {pending ? 'Saving…' : 'Save task'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pending}
              onClick={() => {
                setAction(item.action);
                setDue(item.dueDate ?? '');
                setMode('view');
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <p className={`font-semibold ${done ? 'text-muted line-through' : ''}`}>{item.action}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <span className={`pill ${TONE_CLASS[label.tone]}`}>{label.text}</span>
              {showPatient && (
                <Link href={`/visits/${item.visitId}`} className="font-semibold text-brand-strong underline">
                  {item.patientName}
                </Link>
              )}
            </div>
          </div>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              {done ? (
                <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => run(() => reopenFollowUp(item.id))}>
                  Reopen
                </button>
              ) : (
                <button type="button" className="btn btn-primary" disabled={pending} onClick={() =>
                    run(
                      () => completeFollowUp(item.id),
                      () => showToast({ text: 'Task marked done.', actionLabel: 'Undo', onAction: () => reopenFollowUp(item.id) }),
                    )
                  }
                >
                  <Icon name="check" /> {pending ? 'Saving…' : 'Mark done'}
                </button>
              )}
              <button type="button" className="btn btn-secondary px-3" disabled={pending} onClick={() => setMode('edit')} aria-label={`Edit task: ${item.action}`}>
                <Icon name="edit" size={18} />
              </button>
              <button type="button" className="btn btn-danger px-3" disabled={pending} onClick={() => setMode('confirm-delete')} aria-label={`Delete task: ${item.action}`}>
                <Icon name="trash" size={18} />
              </button>
            </div>
          )}
        </div>
      )}

      {mode === 'confirm-delete' && (
        <div className="notice notice-danger mt-3" role="alertdialog" aria-label="Confirm deleting this task">
          <p className="font-semibold">Delete this task? This cannot be undone.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-danger" disabled={pending} onClick={() => run(() => deleteFollowUp(item.id), () => setMode('view'))}>
              {pending ? 'Deleting…' : 'Yes, delete the task'}
            </button>
            <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => setMode('view')}>
              Keep it
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="field-error mt-2" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
