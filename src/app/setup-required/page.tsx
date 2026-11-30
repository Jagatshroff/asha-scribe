// Shown on every page until Clerk keys are configured.
export default function SetupRequiredPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4">
      <div className="card">
        <h1 className="text-2xl font-bold">ASHA Scribe is running. Sign-in isn’t configured yet.</h1>
        <p className="mt-2 text-muted">Clerk key not set. Add these to the app’s environment, then restart:</p>
        <ul className="mt-3 list-disc pl-6 text-sm">
          <li>
            <code>CLERK_PUBLISHABLE_KEY</code> (starts with <code>pk_</code>)
          </li>
          <li>
            <code>CLERK_SECRET_KEY</code> (starts with <code>sk_</code>, keep private)
          </li>
        </ul>
        <p className="mt-3 text-sm text-muted">Both are in the Clerk Dashboard under API keys.</p>
      </div>
    </main>
  );
}
