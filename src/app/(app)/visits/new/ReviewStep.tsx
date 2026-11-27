'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Icon } from '@/components/Icon.tsx';
import { formatLong, type CalendarDate } from '@/lib/core/dates.ts';
import { blockingProblems, newKey, type Draft, type DraftFact, type DraftFollowUp } from '@/lib/core/draft.ts';
import type { Extraction, FieldStatus } from '@/lib/core/extract.ts';
import { VISIT_TYPES, VISIT_TYPE_LABELS, type VisitType } from '@/lib/core/visit-types.ts';

type Props = {
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  extraction: Extraction;
  transcript: string;
  today: CalendarDate;
  confirmed: boolean;
  setConfirmed: (v: boolean) => void;
  onBack: () => void;
  onSave: () => void;
  saving: boolean;
  saveError: string | null;
  fieldErrors: Record<string, string>;
};

const STATUS_TEXT: Record<FieldStatus, { text: string; cls: string }> = {
  found: { text: 'Taken from your words', cls: 'pill-done' },
  suggested: { text: 'Suggestion — check it', cls: 'pill-pending' },
  missing: { text: 'Not mentioned — please fill in', cls: 'pill-overdue' },
};

function StatusPill({ status }: { status: FieldStatus }) {
  const s = STATUS_TEXT[status];
  return <span className={`pill ${s.cls}`}>{s.text}</span>;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  );
}

export function ReviewStep(props: Props) {
  const { draft, setDraft, extraction, transcript, today, confirmed, setConfirmed, fieldErrors: fe } = props;
  const problems = blockingProblems(draft);
  const canSave = problems.length === 0 && confirmed && !props.saving;

  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const patchFact = (key: string, p: Partial<DraftFact>) =>
    setDraft((d) => ({ ...d, facts: d.facts.map((f) => (f.key === key ? { ...f, ...p } : f)) }));
  const patchFollowUp = (key: string, p: Partial<DraftFollowUp>) =>
    setDraft((d) => ({ ...d, followUps: d.followUps.map((f) => (f.key === key ? { ...f, ...p } : f)) }));

  return (
    <div className="space-y-6">
      {extraction.reviewNotes.length > 0 && (
        <section className="notice notice-warn" aria-labelledby="notes-heading">
          <h2 id="notes-heading" className="flex items-center gap-2 font-bold">
            <Icon name="alert" /> Please check
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {extraction.reviewNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      )}

      <details className="card" open>
        <summary className="cursor-pointer font-bold">What you said</summary>
        <p className="mt-3 whitespace-pre-wrap text-muted">{transcript}</p>
        <p className="field-hint mt-2">Kept with the record so the saved details can be compared with your own words.</p>
      </details>

      <section className="card space-y-4" aria-labelledby="patient-heading">
        <h2 id="patient-heading" className="text-lg font-bold">
          Patient and visit
        </h2>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="patientName" className="field-label">
              Patient name
            </label>
            <StatusPill status={draft.patientName ? extraction.patientName.status : 'missing'} />
          </div>
          <input
            id="patientName"
            className="input"
            value={draft.patientName}
            onChange={(e) => patch({ patientName: e.target.value })}
            maxLength={120}
            aria-invalid={fe.patientName ? true : undefined}
            aria-describedby="patientName-err"
            autoComplete="off"
          />
          <FieldError id="patientName-err" message={fe.patientName} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="visitDate" className="field-label">
              Visit date
            </label>
            <input
              id="visitDate"
              type="date"
              className="input"
              value={draft.visitDate}
              max={today}
              onChange={(e) => patch({ visitDate: e.target.value })}
              aria-invalid={fe.visitDate ? true : undefined}
              aria-describedby="visitDate-hint visitDate-err"
            />
            <p id="visitDate-hint" className="field-hint mt-1">
              {extraction.visitDate.status === 'stated' && 'Taken from your words.'}
              {extraction.visitDate.status === 'assumed_today' && 'Not mentioned, so set to today.'}
              {extraction.visitDate.status === 'ambiguous' && 'The date you said could mean more than one day. Choose one:'}
            </p>
            {draft.visitDateCandidates.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {draft.visitDateCandidates.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`btn ${draft.visitDate === c ? 'btn-primary' : 'btn-secondary'} min-h-[44px] text-sm`}
                    aria-pressed={draft.visitDate === c}
                    onClick={() => patch({ visitDate: c })}
                  >
                    {formatLong(c)}
                  </button>
                ))}
              </div>
            )}
            <FieldError id="visitDate-err" message={fe.visitDate} />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="visitType" className="field-label">
                Type of visit
              </label>
              <StatusPill status={draft.visitType ? extraction.visitType.status : 'missing'} />
            </div>
            <select
              id="visitType"
              className="input"
              value={draft.visitType}
              onChange={(e) => patch({ visitType: e.target.value as VisitType | '' })}
              aria-invalid={fe.visitType ? true : undefined}
              aria-describedby="visitType-err"
            >
              <option value="">Choose…</option>
              {VISIT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {VISIT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
            <FieldError id="visitType-err" message={fe.visitType} />
          </div>
        </div>
      </section>

      <section className="card space-y-4" aria-labelledby="facts-heading">
        <div>
          <h2 id="facts-heading" className="text-lg font-bold">
            Information mentioned
          </h2>
          <p className="field-hint">
            <strong>Reported</strong> means someone told you. Choose <strong>Confirmed by me</strong> only if you checked
            it yourself, for example by measuring. ASHA Scribe never confirms anything for you.
          </p>
        </div>
        {draft.facts.length === 0 && <p className="text-muted">Nothing was picked up. Add anything important.</p>}
        <ul className="space-y-3">
          {draft.facts.map((f, i) => (
            <li key={f.key} className="rounded-xl border border-line p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                <div>
                  <label htmlFor={`${f.key}-label`} className="field-label text-sm">
                    What (item {i + 1})
                  </label>
                  <input
                    id={`${f.key}-label`}
                    className="input"
                    value={f.label}
                    maxLength={80}
                    onChange={(e) => patchFact(f.key, { label: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor={`${f.key}-value`} className="field-label text-sm">
                    Detail
                  </label>
                  <input
                    id={`${f.key}-value`}
                    className="input"
                    value={f.value}
                    maxLength={300}
                    onChange={(e) => patchFact(f.key, { value: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <fieldset className="flex gap-1 rounded-xl border border-line p-1">
                  <legend className="sr-only">How you know this (item {i + 1})</legend>
                  {(['reported', 'confirmed'] as const).map((b) => (
                    <label
                      key={b}
                      className={`flex min-h-[40px] cursor-pointer items-center rounded-lg px-3 text-sm font-semibold ${
                        f.basis === b ? 'bg-brand text-white' : 'text-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        name={`${f.key}-basis`}
                        checked={f.basis === b}
                        onChange={() => patchFact(f.key, { basis: b })}
                      />
                      {b === 'reported' ? 'Reported' : 'Confirmed by me'}
                    </label>
                  ))}
                </fieldset>
                <button
                  type="button"
                  className="btn btn-danger ml-auto min-h-[44px] px-3 text-sm"
                  onClick={() => setDraft((d) => ({ ...d, facts: d.facts.filter((x) => x.key !== f.key) }))}
                  aria-label={`Remove item ${i + 1}`}
                >
                  <Icon name="trash" size={18} /> Remove
                </button>
              </div>
              {f.evidence && <p className="field-hint mt-2">From: “{f.evidence}”</p>}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            setDraft((d) => ({
              ...d,
              facts: [...d.facts, { key: newKey('fact'), label: '', value: '', basis: 'reported', evidence: null }],
            }))
          }
        >
          <Icon name="plus" /> Add information
        </button>
      </section>

      <section className="card" aria-labelledby="notes-label-heading">
        <h2 id="notes-label-heading" className="sr-only">
          Notes
        </h2>
        <label htmlFor="notes" className="field-label">
          Visit notes
        </label>
        <textarea
          id="notes"
          className="input"
          rows={5}
          maxLength={5000}
          value={draft.notes}
          onChange={(e) => patch({ notes: e.target.value })}
        />
      </section>

      <section className="card space-y-4" aria-labelledby="followups-heading">
        <h2 id="followups-heading" className="text-lg font-bold">
          Follow-up tasks
        </h2>
        {draft.followUps.length === 0 && <p className="text-muted">No follow-up was mentioned. Add one if needed.</p>}
        <ul className="space-y-3">
          {draft.followUps.map((f, i) => (
            <li key={f.key} className="rounded-xl border border-line p-3">
              {f.origin === 'suggested' && (
                <p className="mb-2">
                  <span className="pill pill-pending">Suggested from your words</span>
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
                <div>
                  <label htmlFor={`${f.key}-action`} className="field-label text-sm">
                    Task {i + 1}
                  </label>
                  <input
                    id={`${f.key}-action`}
                    className="input"
                    value={f.action}
                    maxLength={300}
                    onChange={(e) => patchFollowUp(f.key, { action: e.target.value })}
                    aria-describedby={`${f.key}-action-err`}
                  />
                  <FieldError id={`${f.key}-action-err`} message={fe[`followUps.${i}.action`]} />
                </div>
                <div>
                  <label htmlFor={`${f.key}-due`} className="field-label text-sm">
                    Due date
                  </label>
                  <input
                    id={`${f.key}-due`}
                    type="date"
                    className="input"
                    value={f.dueDate}
                    min={draft.visitDate || undefined}
                    onChange={(e) => patchFollowUp(f.key, { dueDate: e.target.value })}
                    aria-describedby={`${f.key}-due-err`}
                  />
                  <FieldError id={`${f.key}-due-err`} message={fe[`followUps.${i}.dueDate`]} />
                </div>
              </div>
              {f.hint && !f.dueDate && (
                <div className="notice notice-warn mt-3 text-sm">
                  <p>
                    You said “{f.evidence}”. {f.hint.reason}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {f.hint.kind === 'ambiguous' &&
                      f.hint.candidates.map((c) => (
                        <button
                          key={c}
                          type="button"
                          className="btn btn-secondary min-h-[44px] text-sm"
                          onClick={() => patchFollowUp(f.key, { dueDate: c })}
                        >
                          {formatLong(c)}
                        </button>
                      ))}
                    <button
                      type="button"
                      className="btn btn-secondary min-h-[44px] text-sm"
                      onClick={() => patchFollowUp(f.key, { hint: null })}
                    >
                      Save without a date
                    </button>
                  </div>
                </div>
              )}
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  className="btn btn-danger min-h-[44px] px-3 text-sm"
                  onClick={() => setDraft((d) => ({ ...d, followUps: d.followUps.filter((x) => x.key !== f.key) }))}
                  aria-label={`Remove task ${i + 1}`}
                >
                  <Icon name="trash" size={18} /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            setDraft((d) => ({
              ...d,
              followUps: [
                ...d.followUps,
                { key: newKey('fu'), action: '', dueDate: '', hint: null, origin: 'added', evidence: null },
              ],
            }))
          }
        >
          <Icon name="plus" /> Add follow-up
        </button>
      </section>

      <section className="card space-y-4" aria-labelledby="confirm-heading">
        <h2 id="confirm-heading" className="text-lg font-bold">
          Confirm and save
        </h2>
        {problems.length > 0 && (
          <div className="notice notice-warn" role="status">
            <p className="font-semibold">Before you can save:</p>
            <ul className="mt-1 list-disc pl-6">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-6 w-6 shrink-0 accent-[var(--brand)]"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          <span>
            I have checked this record. It contains only what was said or what I confirmed myself.
          </span>
        </label>
        {props.saveError && (
          <p className="notice notice-danger" role="alert">
            {props.saveError}
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button type="button" className="btn btn-secondary" onClick={props.onBack} disabled={props.saving}>
            Back to description
          </button>
          <button type="button" className="btn btn-primary sm:ml-auto" onClick={props.onSave} disabled={!canSave}>
            {props.saving ? 'Saving…' : 'Save visit'}
          </button>
        </div>
      </section>
    </div>
  );
}
