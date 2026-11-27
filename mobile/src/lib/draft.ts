// The editable record on the review screen. Same rules as the web app:
// only exact dates are filled in; ambiguous or vague dates must be chosen
// (or explicitly cleared); nothing saves without explicit confirmation.
import type { DateResolution, Extraction, Language, VisitType } from './types';

export type DraftFact = { key: string; label: string; value: string; basis: 'reported' | 'confirmed' };
export type DraftFollowUp = {
  key: string;
  action: string;
  dueDate: string;
  hint: Exclude<DateResolution, { kind: 'exact' }> | null;
  evidence: string;
  origin: 'stated' | 'suggested' | 'added';
};
export type Draft = {
  patientName: string;
  visitDate: string;
  visitDateCandidates: string[];
  visitType: VisitType | '';
  notes: string;
  facts: DraftFact[];
  followUps: DraftFollowUp[];
};

let n = 0;
export const key = (p: string) => `${p}-${Date.now().toString(36)}-${(n++).toString(36)}`;

export function buildDraft(x: Extraction, transcript: string): Draft {
  return {
    patientName: x.patientName.value ?? '',
    visitDate: x.visitDate.value ?? '',
    visitDateCandidates: x.visitDate.candidates,
    visitType: x.visitType.value ?? '',
    notes: transcript.trim(),
    facts: x.facts.map((f) => ({ key: key('f'), label: f.label, value: f.value, basis: f.basis })),
    followUps: x.followUps.map((f) => {
      const due = f.due;
      return {
        key: key('u'),
        action: f.action,
        dueDate: due?.kind === 'exact' ? due.date : '',
        hint: due && due.kind !== 'exact' ? due : null,
        evidence: f.evidence,
        origin: f.origin,
      };
    }),
  };
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function blockingProblems(d: Draft): string[] {
  const out: string[] = [];
  if (!d.patientName.trim()) out.push('Enter the patient’s name.');
  if (!ISO.test(d.visitDate)) out.push('Choose the visit date.');
  if (!d.visitType) out.push('Choose the type of visit.');
  d.followUps.forEach((f) => {
    if (f.action.trim() && f.hint && !f.dueDate) out.push(`Choose a date for “${f.action}”, or save it without one.`);
    if (f.dueDate && !ISO.test(f.dueDate)) out.push(`Write the date for “${f.action}” as YYYY-MM-DD.`);
  });
  return out;
}

export function toPayload(d: Draft, meta: { clientRequestId: string; transcript: string; language: Language; confirmed: boolean }) {
  return {
    clientRequestId: meta.clientRequestId,
    patientName: d.patientName,
    visitDate: d.visitDate,
    visitType: d.visitType,
    notes: d.notes,
    facts: d.facts.filter((f) => f.label.trim() && f.value.trim()).map(({ label, value, basis }) => ({ label, value, basis })),
    followUps: d.followUps.filter((f) => f.action.trim()).map((f) => ({ action: f.action, dueDate: f.dueDate || null })),
    originalTranscript: meta.transcript,
    language: meta.language,
    // Voice on the phone comes through the keyboard's dictation, which the
    // app cannot tell apart from typing, so it is honestly recorded as text.
    inputMethod: 'text' as const,
    confirmed: meta.confirmed,
  };
}

// Hands the extraction from the Record screen to the Review screen.
let pending: { extraction: Extraction; transcript: string; language: Language; today: string } | null = null;
export const reviewStore = {
  set(v: NonNullable<typeof pending>) {
    pending = v;
  },
  get() {
    return pending;
  },
  clear() {
    pending = null;
  },
};
