import Link from 'next/link';
import { Suspense } from 'react';
import { SignIn } from '@clerk/nextjs';

export const metadata = { title: 'Sign in · ASHA Scribe' };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand font-bold text-white">
          AS
        </span>
        <div>
          <h1 className="text-xl font-bold">ASHA Scribe</h1>
          <p className="text-sm text-muted">Visit records and follow-ups</p>
        </div>
      </div>
      <Suspense>
        <SignIn path="/login" routing="path" signUpUrl="/signup" />
      </Suspense>
      <p className="text-center text-sm text-muted">
        Prototype. Use synthetic data only, never real patient details.{' '}
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
      </p>
    </main>
  );
}
