import Link from 'next/link';
import { Suspense } from 'react';
import { SignUp } from '@clerk/nextjs';

export const metadata = { title: 'Create account · ASHA Scribe' };

// New accounts are ASHA workers. An administrator assigns other roles.
export default function SignupPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-10">
      <h1 className="text-xl font-bold">Create your ASHA Scribe account</h1>
      <Suspense>
        <SignUp path="/signup" routing="path" signInUrl="/login" />
      </Suspense>
      <p className="text-center text-sm text-muted">
        New accounts start as ASHA worker accounts.{' '}
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
      </p>
    </main>
  );
}
