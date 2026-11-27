'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { updateVisit } from '@/app/actions/records.ts';
import { Icon } from '@/components/Icon.tsx';
import type { CalendarDate } from '@/lib/core/dates.ts';
import { newKey } from '@/lib/core/draft.ts';
import type { FactBasis } from '@/lib/core/visit-schema.ts';
import { VISIT_TYPES, VISIT_TYPE_LABELS, type VisitType } from '@/lib/core/visit-types.ts';

type Fact = { key: string; label: string; value: string; basis: FactBasis };

type Props = {
  visitId: string;
  today: CalendarDate;
  initial: { patientName: string; visitDate: CalendarDate; visitType: VisitType; notes: string; facts: Omit<Fact, 'key'>[] };
};

export function EditVisitForm({ visitId, today, initial }: Props) {
  const router = useRouter();
  const [patientName, setPatientName] = useState(initial.patientName);
  const [visitDate, setVisitDate] = useState(initial.visitDate);
  const [visitType, setVisitType] = useState<VisitType>(initial.visitType);
  const [notes, setNotes] = useState(initial.notes);
  const [facts, setFacts] = useState<Fact[]>(initial.facts.map((f) => ({ ...f, key: newKey('f') })));
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  const patchFact = (key: string, p: Partial<Fact>) => setFacts((fs) => fs.map((f) => (f.key === key ? { ...f, ...p } : f)));

  const submit = () => {
    const cleaned = facts.filter((f) => f.label.trim() || f.value.trim());
    setFacts(cleaned);
    setMessage(null);
    setErrors({});
    start(async () => {
      try {
        const r = await updateVisit(visitId, {
          patientName,
          visitDate,
          visitType,
          notes,
          facts: cleaned.map(({ label, value, basis }) => ({ label, value, basis })),
        });
        if (!r.ok) {
          setMessage(r.message);
          setErrors(r.fieldErrors ?? {});
          return;
        }
        router.push(`/visits/${visitId}`);
      } catch {
        setMessage('Could not reach the server. Your changes are kept; try again.');
      }
    });
  };

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <section className="card space-y-4">
        <div>
          <label htmlFor="patientName" className="field-label">
            Patient name
          </label>
          <input id="patientName" className="input" value={patientName} maxLength={120} onChange={(e) => setPatientName(e.target.value)} aria-invalid={errors.patientName ? true : undefined} />
          {errors.patientName && <p className="field-error" role="alert">{errors.patientName}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="visitDate" className="field-label">
              Visit date
            </label>
            <input id="visitDate" type="date" className="input" value={visitDate} max={today} onChange={(e) => setVisitDate(e.target.value)} aria-invalid={errors.visitDate ? true : undefined} />
            {errors.visitDate && <p className="field-error" role="alert">{errors.visitDate}</p>}
          </div>
          <div>
            <label htmlFor="visitType" className="field-label">
              Type of visit
            </label>
            <select id="visitType" className="input" value={visitType} onChange={(e) => setVisitType(e.target.value as VisitType)}>
              {VISIT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {VISIT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-bold">Information recorded</h2>
        <ul className="space-y-3">
          {facts.map((f, i) => (
            <li key={f.key} className="rounded-xl border border-line p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                <div>
                  <label htmlFor={`${f.key}-l`} className="field-label text-sm">
                    What (item {i + 1})
                  </label>
                  <input id={`${f.key}-l`} className="input" value={f.label} maxLength={80} onChange={(e) => patchFact(f.key, { label: e.target.value })} />
                </div>
                <div>
                  <label htmlFor={`${f.key}-v`} className="field-label text-sm">
                    Detail
                  </label>
                  <input id={`${f.key}-v`} className="input" value={f.value} maxLength={300} onChange={(e) => patchFact(f.key, { value: e.target.value })} />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="flex min-h-[44px] items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" className="h-5 w-5" checked={f.basis === 'confirmed'} onChange={(e) => patchFact(f.key, { basis: e.target.checked ? 'confirmed' : 'reported' })} />
                  Confirmed by me
                </label>
                <button type="button" className="btn btn-danger ml-auto min-h-[44px] px-3 text-sm" onClick={() => setFacts((fs) => fs.filter((x) => x.key !== f.key))} aria-label={`Remove item ${i + 1}`}>
                  <Icon name="trash" size={18} /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-secondary" onClick={() => setFacts((fs) => [...fs, { key: newKey('f'), label: '', value: '', basis: 'reported' }])}>
          <Icon name="plus" /> Add information
        </button>
      </section>

      <section className="card">
        <label htmlFor="notes" className="field-label">
          Visit notes
        </label>
        <textarea id="notes" className="input" rows={5} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </section>

      {message && (
        <p className="notice notice-danger" role="alert">
          {message}
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" className="btn btn-secondary" onClick={() => router.push(`/visits/${visitId}`)} disabled={pending}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary sm:ml-auto" disabled={pending || !patientName.trim()}>
          {pending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
