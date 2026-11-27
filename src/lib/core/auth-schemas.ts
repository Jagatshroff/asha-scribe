import { z } from 'zod';
import { LANGUAGES } from './languages.ts';

export { LANGUAGES, LANGUAGE_LABELS, type Language } from './languages.ts';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Enter your email address.')
  .max(254, 'This email address is too long.')
  .email('Enter a valid email address.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.').max(128, 'This password is too long.'),
});

export const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Enter your full name.')
    .max(120, 'Use 120 characters or fewer.'),
  email,
  password: z
    .string()
    .min(10, 'Use at least 10 characters.')
    .max(128, 'Use 128 characters or fewer.'),
  language: z.enum(LANGUAGES, { message: 'Choose a language.' }),
});

export type FieldErrors = Partial<Record<string, string>>;

// Turns a zod error into one message per field, for forms.
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
