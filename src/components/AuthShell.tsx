import type { ReactNode } from 'react';

// Shared frame for the sign-in and sign-up pages.
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-xl font-bold text-white"
        >
          AS
        </span>
        <div>
          <p className="text-lg font-bold leading-tight">ASHA Scribe</p>
          <p className="text-sm text-muted">Visit records and follow-ups</p>
        </div>
      </div>
      <div className="card">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        Prototype for demonstration. Use synthetic data only, never real patient details.
      </p>
    </main>
  );
}
