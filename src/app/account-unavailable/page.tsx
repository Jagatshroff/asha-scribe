import { SignOutButton } from '@clerk/nextjs';

// Signed in with Clerk, but there is no active ASHA Scribe account for this
// person: it was deactivated or deleted, or new sign-ups are closed.
export default function AccountUnavailablePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="card">
        <h1 className="text-2xl font-bold">This account can’t use ASHA Scribe</h1>
        <p className="mt-2 text-muted">
          Your sign-in worked, but there is no active ASHA Scribe account for it. It may have been deactivated, or your
          programme has not added you yet. Ask your administrator.
        </p>
        <SignOutButton redirectUrl="/login">
          <button type="button" className="btn btn-secondary mt-6">
            Sign out
          </button>
        </SignOutButton>
      </div>
    </main>
  );
}
