'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asUser, userForAction } from '@/lib/server/dal.ts';
import { classifyDbError } from '@/lib/server/db.ts';
import { extractVisit, type Extraction } from '@/lib/core/extract.ts';
import { extractionSchema, visitSaveSchema } from '@/lib/core/visit-schema.ts';
import { todayInIndia } from '@/lib/core/dates.ts';
import { LANGUAGES } from '@/lib/core/languages.ts';

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

const SESSION_ENDED = 'Your session has ended or you do not have access. Sign in again.';

function issuesToFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Extraction runs on the server, so an AI model can replace the rules engine
// without changing the browser code, and its output is validated here
// before anything is shown.
// ---------------------------------------------------------------------------

const extractInput = z.object({
  text: z.string().trim().min(3, 'Describe the visit first.').max(10_000, 'The description is too long.'),
  language: z.enum(LANGUAGES),
});

export async function extractDescription(input: unknown): Promise<ActionResult<{ extraction: Extraction; today: string }>> {
  const user = await userForAction('asha_worker');
  if (!user) return { ok: false, message: SESSION_ENDED };

  const parsed = extractInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Check the description.' };

  const today = todayInIndia();
  const extraction = extractVisit(parsed.data.text, parsed.data.language, today);
  const checked = extractionSchema.safeParse(extraction);
  if (!checked.success) {
    // Never show unvalidated output. The person can still fill the form by hand.
    return { ok: false, message: 'The description could not be read automatically. Enter the details by hand.' };
  }
  return { ok: true, data: { extraction: checked.data, today } };
}

// ---------------------------------------------------------------------------
// Save. Row level security makes the database refuse a visit for any worker
// but the signed-in one. A retry with the same clientRequestId returns the
// visit that was already saved instead of creating a second one.
// ---------------------------------------------------------------------------

export async function saveVisit(input: unknown): Promise<ActionResult<{ visitId: string; duplicate: boolean }>> {
  const user = await userForAction('asha_worker');
  if (!user) return { ok: false, message: SESSION_ENDED };

  const parsed = visitSaveSchema(todayInIndia()).safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Some details need attention.', fieldErrors: issuesToFieldErrors(parsed.error) };
  }
  const v = parsed.data;

  try {
    const result = await asUser(async (db) => {
      const inserted = await db.query<{ id: string }>(
        `insert into visits (worker_id, client_request_id, patient_name, visit_date, visit_type, notes,
                             reported_facts, original_transcript, transcript_language, input_method)
         values (app_current_user_id(), $1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9)
         on conflict (worker_id, client_request_id) do nothing
         returning id`,
        [
          v.clientRequestId,
          v.patientName,
          v.visitDate,
          v.visitType,
          v.notes,
          JSON.stringify(v.facts),
          v.originalTranscript,
          v.language,
          v.inputMethod,
        ],
      );
      if (inserted.rows[0]) {
        const visitId = inserted.rows[0].id;
        for (const f of v.followUps) {
          await db.query(
            `insert into follow_ups (visit_id, worker_id, action, due_date)
             values ($1, app_current_user_id(), $2, $3)
             on conflict (visit_id, lower(btrim(action))) do nothing`,
            [visitId, f.action, f.dueDate],
          );
        }
        return { visitId, duplicate: false };
      }
      // Same request seen before: hand back the visit it created.
      const existing = await db.query<{ id: string }>(
        `select id from visits where worker_id = app_current_user_id() and client_request_id = $1`,
        [v.clientRequestId],
      );
      if (!existing.rows[0]) throw new Error('visit_missing_after_conflict');
      return { visitId: existing.rows[0].id, duplicate: true };
    });
    revalidatePath('/', 'layout');
    return { ok: true, data: result };
  } catch (error) {
    const { code } = classifyDbError(error);
    if (code === 'rls_denied' || code === 'forbidden') return { ok: false, message: SESSION_ENDED };
    if (code === 'invalid') return { ok: false, message: 'Some details were not accepted. Check the dates and try again.' };
    return { ok: false, message: 'The visit could not be saved. Your entries are kept; try again.' };
  }
}
