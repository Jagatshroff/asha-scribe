'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { addFollowUp, deleteVisit } from '@/app/actions/records.ts';
import { Icon } from '@/components/Icon.tsx';
import type { CalendarDate } from '@/lib/core/dates.ts';

export function AddFollowUp({ visitId, visitDate }: { visitId: string; visitDate: CalendarDate }) {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState('');
  const [due, setDue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!open) {
    return (
      <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>
        <Icon name="plus" /> Add follow-up
      </button>
    );
  }
  return (
    <div className="space-y-3 rounded-xl border border-line p-4">
      <div>
        <label htmlFor="new-action" className="field-label text-sm">
          New task
        </label>
        <input id="new-action" className="input" value={action} maxLength={300} onChange={(e) => setAction(e.target.value)} />
      </div>
      <div>
        <label htmlFor="new-due" className="field-label text-sm">
          Due date (optional)
        </label>
        <input id="new-due" type="date" className="input sm:max-w-xs" value={due} min={visitDate} onChange={(e) => setDue(e.target.value)} />
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          disabled={pending || !action.trim()}
          onClick={() =>
            start(async () => {
              setError(null);
              const r = await addFollowUp(visitId, { action, dueDate: due || null });
              if (!r.ok) {
                setError(r.message);
                return;
              }
              setAction('');
              setDue('');
              setOpen(false);
            })
          }
        >
          {pending ? 'Adding…' : 'Add task'}
        </button>
        <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export function VisitActions({ visitId, patientName }: { visitId: string; patientName: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Link href={`/visits/${visitId}/edit`} className="btn btn-secondary">
          <Icon name="edit" /> Edit visit
        </Link>
        {!confirming && (
          <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
            <Icon name="trash" /> Delete visit
          </button>
        )}
      </div>
      {confirming && (
        <div className="notice notice-danger" role="alertdialog" aria-label="Confirm deleting this visit">
          <p className="font-semibold">Delete the visit for {patientName}?</p>
          <p className="mt-1">This also deletes its follow-up tasks. It cannot be undone.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-danger"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  setError(null);
                  const r = await deleteVisit(visitId, 'DELETE');
                  if (!r.ok) {
                    setError(r.message);
                    return;
                  }
                  router.push('/visits?deleted=1');
                })
              }
            >
              {pending ? 'Deleting…' : 'Yes, delete this visit'}
            </button>
            <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => setConfirming(false)}>
              Keep it
            </button>
          </div>
          {error && (
            <p className="field-error mt-2" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
