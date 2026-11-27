import { z } from 'zod';
import { addDays, isCalendarDate } from './dates.ts';
import { LANGUAGES } from './languages.ts';
import { VISIT_TYPES } from './visit-types.ts';

const calendarDate = z.string().refine(isCalendarDate, 'Enter a valid date.');

// ---------------------------------------------------------------------------
// Extraction output. Checked before anything is shown, so a faulty extractor
// (today rules, later possibly an AI model) shows an error, not bad data.
// ---------------------------------------------------------------------------

const dateResolution = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('exact'), date: calendarDate }),
  z.object({ kind: z.literal('ambiguous'), candidates: z.array(calendarDate).min(2).max(3), reason: z.string().max(300) }),
  z.object({ kind: z.literal('vague'), reason: z.string().max(300) }),
]);

const fieldStatus = z.enum(['found', 'suggested', 'missing']);

export const extractionSchema = z
  .object({
    engine: z.literal('rules-v1'),
    patientName: z.object({ value: z.string().min(1).max(120).nullable(), status: fieldStatus, evidence: z.string().max(10_000).nullable() }),
    visitType: z.object({ value: z.enum(VISIT_TYPES).nullable(), status: fieldStatus, evidence: z.string().max(10_000).nullable() }),
    visitDate: z.object({
      value: calendarDate.nullable(),
      status: z.enum(['stated', 'assumed_today', 'ambiguous']),
      candidates: z.array(calendarDate).max(3),
      evidence: z.string().max(10_000).nullable(),
    }),
    facts: z
      .array(
        z.object({
          label: z.string().min(1).max(80),
          value: z.string().min(1).max(300),
          // Extraction may only report. Confirmation is a human decision.
          basis: z.literal('reported'),
          evidence: z.string().max(10_000),
        }),
      )
      .max(40),
    followUps: z
      .array(
        z.object({
          action: z.string().min(1).max(300),
          due: dateResolution.nullable(),
          evidence: z.string().max(10_000),
          origin: z.enum(['stated', 'suggested']),
        }),
      )
      .max(15),
    reviewNotes: z.array(z.string().max(500)).max(40),
  })
  .strict();

// ---------------------------------------------------------------------------
// The reviewed record the person confirms. Checked again on the server.
// ---------------------------------------------------------------------------

export const FACT_BASES = ['reported', 'confirmed'] as const;
export type FactBasis = (typeof FACT_BASES)[number];

export function visitSaveSchema(today: string) {
  return z
    .object({
      clientRequestId: z.uuid('Missing request id. Reload the page and try again.'),
      patientName: z.string().trim().min(1, 'Enter the patient’s name.').max(120, 'Use 120 characters or fewer.'),
      visitDate: calendarDate
        .refine((d) => d <= today, 'The visit date cannot be in the future.')
        .refine((d) => d >= addDays(today, -366), 'The visit date is more than a year ago. Check it.'),
      visitType: z.enum(VISIT_TYPES, { message: 'Choose the type of visit.' }),
      notes: z.string().max(5000, 'Notes are limited to 5000 characters.'),
      facts: z
        .array(
          z.object({
            label: z.string().trim().min(1, 'Each fact needs a label.').max(80),
            value: z.string().trim().min(1, 'Each fact needs a value.').max(300),
            basis: z.enum(FACT_BASES),
          }),
        )
        .max(30, 'Keep it to 30 facts or fewer.'),
      followUps: z
        .array(
          z.object({
            action: z.string().trim().min(1, 'Describe the follow-up.').max(300),
            dueDate: calendarDate.nullable(),
          }),
        )
        .max(10, 'Keep it to 10 follow-ups or fewer.'),
      originalTranscript: z.string().max(10_000),
      language: z.enum(LANGUAGES),
      inputMethod: z.enum(['voice', 'text']),
      // The save button is only enabled after this box is ticked; the server
      // refuses a record that was not explicitly confirmed.
      confirmed: z.literal(true, { message: 'Confirm that you have reviewed the record.' }),
    })
    .strict()
    .superRefine((v, ctx) => {
      const seen = new Set<string>();
      v.followUps.forEach((f, i) => {
        const key = f.action.toLowerCase().replace(/\s+/g, ' ');
        if (seen.has(key)) {
          ctx.addIssue({ code: 'custom', path: ['followUps', i, 'action'], message: 'This follow-up is listed twice.' });
        }
        seen.add(key);
        if (f.dueDate && f.dueDate < v.visitDate) {
          ctx.addIssue({ code: 'custom', path: ['followUps', i, 'dueDate'], message: 'The due date is before the visit date.' });
        }
      });
    });
}

export type VisitSaveInput = z.infer<ReturnType<typeof visitSaveSchema>>;
