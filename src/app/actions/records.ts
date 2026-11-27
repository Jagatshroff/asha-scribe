'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asUser, userForAction } from '@/lib/server/dal.ts';
import { classifyDbError } from '@/lib/server/db.ts';
import { addDays, isCalendarDate, todayInIndia } from '@/lib/core/dates.ts';
import { FACT_BASES } from '@/lib/core/visit-schema.ts';
import { VISIT_TYPES } from '@/lib/core/visit-types.ts';

export type MutationResult = { ok: true } | { ok: false; message: string; fieldErrors?: Record<string, string> };

const NO_ACCESS = 'That record was not found, or you cannot change it.';
const FAILED = 'The change could not be saved. Try again.';

const id = z.uuid('Invalid record.');
const calendarDate = z.string().refine(isCalendarDate, 'Enter a valid date.');

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = i.path.join('.') || 'form';
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

// Runs one change as the signed-in ASHA worker. Row level security makes the
// database touch only the worker's own rows; zero rows changed means the
// record does not exist or is not theirs.
async function change(sql: string, args: unknown[]): Promise<MutationResult> {
  const user = await userForAction('asha_worker');
  if (!user) return { ok: false, message: 'Your session has ended or you do not have access. Sign in again.' };
  try {
    const r = await asUser((db) => db.query(sql, args));
    if (r.rowCount === 0) return { ok: false, message: NO_ACCESS };
  } catch (error) {
    const { code } = classifyDbError(error);
    if (code === 'conflict') return { ok: false, message: 'That follow-up already exists on this visit.' };
    if (code === 'invalid') return { ok: false, message: 'Some details were not accepted. Check the dates.' };
    return { ok: false, message: FAILED };
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

// ---- follow-ups ---------------------------------------------------------------

export async function completeFollowUp(followUpId: string): Promise<MutationResult> {
  if (!id.safeParse(followUpId).success) return { ok: false, message: NO_ACCESS };
  return change(
    `update follow_ups set status = 'completed', completed_at = now()
      where id = $1 and status = 'pending'`,
    [followUpId],
  );
}

export async function reopenFollowUp(followUpId: string): Promise<MutationResult> {
  if (!id.safeParse(followUpId).success) return { ok: false, message: NO_ACCESS };
  return change(
    `update follow_ups set status = 'pending', completed_at = null
      where id = $1 and status = 'completed'`,
    [followUpId],
  );
}

export async function deleteFollowUp(followUpId: string): Promise<MutationResult> {
  if (!id.safeParse(followUpId).success) return { ok: false, message: NO_ACCESS };
  return change(`delete from follow_ups where id = $1`, [followUpId]);
}

const followUpInput = z.object({
  action: z.string().trim().min(1, 'Describe the follow-up.').max(300, 'Use 300 characters or fewer.'),
  dueDate: calendarDate.nullable(),
});

export async function updateFollowUp(followUpId: string, input: unknown): Promise<MutationResult> {
  if (!id.safeParse(followUpId).success) return { ok: false, message: NO_ACCESS };
  const p = followUpInput.safeParse(input);
  if (!p.success) return { ok: false, message: 'Check the follow-up.', fieldErrors: fieldErrors(p.error) };
  return change(
    `update follow_ups fu set action = $2, due_date = $3
       from visits v
      where fu.id = $1 and v.id = fu.visit_id
        and ($3::date is null or $3::date >= v.visit_date)`,
    [followUpId, p.data.action, p.data.dueDate],
  );
}

export async function addFollowUp(visitId: string, input: unknown): Promise<MutationResult> {
  if (!id.safeParse(visitId).success) return { ok: false, message: NO_ACCESS };
  const p = followUpInput.safeParse(input);
  if (!p.success) return { ok: false, message: 'Check the follow-up.', fieldErrors: fieldErrors(p.error) };
  // Insert only against a visit the caller owns and only with a due date on
  // or after that visit.
  return change(
    `insert into follow_ups (visit_id, worker_id, action, due_date)
     select v.id, app_current_user_id(), $2, $3
       from visits v
      where v.id = $1 and v.worker_id = app_current_user_id()
        and ($3::date is null or $3::date >= v.visit_date)`,
    [visitId, p.data.action, p.data.dueDate],
  );
}

// ---- visits --------------------------------------------------------------------

export async function updateVisit(visitId: string, input: unknown): Promise<MutationResult> {
  if (!id.safeParse(visitId).success) return { ok: false, message: NO_ACCESS };
  const today = todayInIndia();
  const schema = z
    .object({
      patientName: z.string().trim().min(1, 'Enter the patient’s name.').max(120),
      visitDate: calendarDate
        .refine((d) => d <= today, 'The visit date cannot be in the future.')
        .refine((d) => d >= addDays(today, -366), 'The visit date is more than a year ago. Check it.'),
      visitType: z.enum(VISIT_TYPES, { message: 'Choose the type of visit.' }),
      notes: z.string().max(5000),
      facts: z
        .array(
          z.object({
            label: z.string().trim().min(1, 'Each item needs a label.').max(80),
            value: z.string().trim().min(1, 'Each item needs a detail.').max(300),
            basis: z.enum(FACT_BASES),
          }),
        )
        .max(30),
    })
    .strict();
  const p = schema.safeParse(input);
  if (!p.success) return { ok: false, message: 'Some details need attention.', fieldErrors: fieldErrors(p.error) };

  const user = await userForAction('asha_worker');
  if (!user) return { ok: false, message: 'Your session has ended or you do not have access. Sign in again.' };
  try {
    const outcome = await asUser(async (db) => {
      const early = await db.query(
        `select 1 from follow_ups where visit_id = $1 and due_date < $2 limit 1`,
        [visitId, p.data.visitDate],
      );
      if (early.rowCount) return 'followup_before_visit' as const;
      const r = await db.query(
        `update visits set patient_name = $2, visit_date = $3, visit_type = $4, notes = $5, reported_facts = $6::jsonb
          where id = $1`,
        [visitId, p.data.patientName, p.data.visitDate, p.data.visitType, p.data.notes, JSON.stringify(p.data.facts)],
      );
      return r.rowCount === 1 ? ('ok' as const) : ('no_access' as const);
    });
    if (outcome === 'followup_before_visit') {
      return {
        ok: false,
        message: 'A follow-up on this visit is due before the new visit date.',
        fieldErrors: { visitDate: 'A follow-up is due before this date. Change that follow-up first.' },
      };
    }
    if (outcome === 'no_access') return { ok: false, message: NO_ACCESS };
  } catch {
    return { ok: false, message: FAILED };
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function deleteVisit(visitId: string, confirmation: string): Promise<MutationResult> {
  if (!id.safeParse(visitId).success) return { ok: false, message: NO_ACCESS };
  // The delete button sends this word only after the person confirms on screen.
  if (confirmation !== 'DELETE') return { ok: false, message: 'Confirm the deletion first.' };
  return change(`delete from visits where id = $1`, [visitId]);
}
