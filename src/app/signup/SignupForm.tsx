'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signUp, type AuthFormState } from '@/app/actions/auth.ts';
import { FormField } from '@/components/FormField.tsx';
import { LANGUAGES, LANGUAGE_LABELS } from '@/lib/core/languages.ts';

export function SignupForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signUp, {});
  return (
    <form action={action} noValidate className="space-y-4">
      {state.message && (
        <p className="notice notice-danger" role="alert">
          {state.message}
        </p>
      )}
      <FormField
        id="fullName"
        label="Full name"
        autoComplete="name"
        required
        defaultValue={state.values?.fullName}
        error={state.errors?.fullName}
      />
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters."
        required
        error={state.errors?.password}
      />
      <div>
        <label htmlFor="language" className="field-label">
          Language for voice input
        </label>
        <select
          id="language"
          name="language"
          className="input"
          defaultValue={state.values?.language ?? 'en-IN'}
          aria-invalid={state.errors?.language ? true : undefined}
        >
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code]}
            </option>
          ))}
        </select>
        {state.errors?.language && (
          <p className="field-error" role="alert">
            {state.errors.language}
          </p>
        )}
      </div>
      <p className="field-hint">
        New accounts are ASHA worker accounts. An administrator assigns supervisor or administrator access.
      </p>
      <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
        {pending ? 'Creating account…' : 'Create account'}
      </button>
      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-brand-strong underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
