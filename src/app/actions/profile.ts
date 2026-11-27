'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asUser, userForAction } from '@/lib/server/dal.ts';
import { fieldErrors, type FieldErrors } from '@/lib/core/auth-schemas.ts';
import { LANGUAGES } from '@/lib/core/languages.ts';

export type ProfileFormState = { errors?: FieldErrors; message?: string; ok?: boolean };

const profileSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.').max(120, 'Use 120 characters or fewer.'),
  language: z.enum(LANGUAGES, { message: 'Choose a language.' }),
});

export async function updateProfile(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const user = await userForAction();
  if (!user) return { message: 'Your session has ended. Sign in again.' };

  const parsed = profileSchema.safeParse({
    fullName: formData.get('fullName'),
    language: formData.get('language'),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    // Only these two columns are writable by the app's database role, and
    // row level security limits the update to the caller's own row.
    const updated = await asUser((db) =>
      db.query(
        `update users set full_name = $1, preferred_language = $2
          where id = app_current_user_id()`,
        [parsed.data.fullName, parsed.data.language],
      ),
    );
    if (updated.rowCount !== 1) return { message: 'Your profile could not be saved. Sign in again and retry.' };
  } catch {
    return { message: 'Your profile could not be saved. Try again.' };
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}
