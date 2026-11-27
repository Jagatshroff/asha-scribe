// The editable record shown on the review screen, built from extraction
// output, and the save payload built from it. Pure, so it is unit tested.

import type { DateResolution } from './date-parse.ts';
import type { CalendarDate } from './dates.ts';
import type { Extraction } from './extract.ts';
import type { Language } from './languages.ts';
import type { FactBasis } from './visit-schema.ts';
import type { VisitType } from './visit-types.ts';

export type DraftFact = { key: string; label: string; value: string; basis: FactBasis; evidence: string | null };

export type DraftFollowUp = {
  key: string;
  action: string;
  // Only an exact date is filled in. Ambiguous or vague dates leave this
  // empty and show `hint` so the person chooses.
  dueDate: CalendarDate | '';
  hint: Exclude<DateResolution, { kind: 'exact' }> | null;
  origin: 'stated' | 'suggested' | 'added';
  evidence: string | null;
};

export type Draft = {
  patientName: string;
  visitDate: CalendarDate | '';
  visitDateCandidates: CalendarDate[];
  visitType: VisitType | '';
  notes: string;
  facts: DraftFact[];
  followUps: DraftFollowUp[];
};

let counter = 0;
export const newKey = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function buildDraft(x: Extraction, transcript: string): Draft {
  return {
    patientName: x.patientName.value ?? '',
    visitDate: x.visitDate.value ?? '',
    visitDateCandidates: x.visitDate.candidates,
    visitType: x.visitType.value ?? '',
    notes: transcript.trim(),
    facts: x.facts.map((f) => ({ key: newKey('fact'), label: f.label, value: f.value, basis: f.basis, evidence: f.evidence })),
    followUps: x.followUps.map((f) => {
      const due = f.due;
      return {
        key: newKey('fu'),
        action: f.action,
        dueDate: due?.kind === 'exact' ? due.date : '',
        hint: due && due.kind !== 'exact' ? due : null,
        origin: f.origin,
        evidence: f.evidence,
      };
    }),
  };
}

export type SaveMeta = {
  clientRequestId: string;
  originalTranscript: string;
  language: Language;
  inputMethod: 'voice' | 'text';
  confirmed: boolean;
};

// Blank rows the person added and left empty are dropped, not saved.
export function draftToPayload(d: Draft, meta: SaveMeta) {
  return {
    clientRequestId: meta.clientRequestId,
    patientName: d.patientName,
    visitDate: d.visitDate,
    visitType: d.visitType,
    notes: d.notes,
    facts: d.facts
      .filter((f) => f.label.trim() || f.value.trim())
      .map((f) => ({ label: f.label, value: f.value, basis: f.basis })),
    followUps: d.followUps
      .filter((f) => f.action.trim())
      .map((f) => ({ action: f.action, dueDate: f.dueDate || null })),
    originalTranscript: meta.originalTranscript,
    language: meta.language,
    inputMethod: meta.inputMethod,
    confirmed: meta.confirmed,
  };
}

// What still blocks saving, in plain words, for the summary above the button.
export function blockingProblems(d: Draft): string[] {
  const out: string[] = [];
  if (!d.patientName.trim()) out.push('Enter the patient’s name.');
  if (!d.visitDate) out.push('Choose the visit date.');
  if (!d.visitType) out.push('Choose the type of visit.');
  d.followUps.forEach((f) => {
    if (f.action.trim() && f.hint && !f.dueDate) {
      out.push(`Choose a date for “${f.action}”, or clear its date note to save it without one.`);
    }
  });
  return out;
}
