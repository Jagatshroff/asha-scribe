'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { logIn, type AuthFormState } from '@/app/actions/auth.ts';
import { FormField } from '@/components/FormField.tsx';

export function LoginForm({ next }: { next: string | null }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(logIn, {});
  return (
    <form action={action} noValidate className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      {state.message && (
        <p className="notice notice-danger" role="alert">
          {state.message}
        </p>
      )}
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
        autoComplete="current-password"
        required
        error={state.errors?.password}
      />
      <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
      <p className="text-center text-sm text-muted">
        New ASHA worker?{' '}
        <Link href="/signup" className="font-semibold text-brand-strong underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
