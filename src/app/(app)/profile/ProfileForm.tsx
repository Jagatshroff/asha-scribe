'use client';

import { useActionState } from 'react';
import { updateProfile, type ProfileFormState } from '@/app/actions/profile.ts';
import { FormField } from '@/components/FormField.tsx';
import { LANGUAGES, LANGUAGE_LABELS, type Language } from '@/lib/core/languages.ts';

export function ProfileForm({ fullName, language }: { fullName: string; language: Language }) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(updateProfile, {});
  return (
    <form action={action} noValidate className="space-y-4">
      {state.ok && (
        <p className="notice notice-ok" role="status">
          Your profile is saved.
        </p>
      )}
      {state.message && (
        <p className="notice notice-danger" role="alert">
          {state.message}
        </p>
      )}
      <FormField id="fullName" label="Full name" defaultValue={fullName} required error={state.errors?.fullName} />
      <div>
        <label htmlFor="language" className="field-label">
          Default language for voice input
        </label>
        <select id="language" name="language" className="input" defaultValue={language}>
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code]}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  );
}
