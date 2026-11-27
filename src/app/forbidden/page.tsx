import Link from 'next/link';
import { requireUser } from '@/lib/server/dal.ts';
import { homePathFor, ROLE_LABELS } from '@/lib/core/roles.ts';

export default async function ForbiddenPage() {
  const user = await requireUser();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="card">
        <h1 className="text-2xl font-bold">You don’t have access to that page</h1>
        <p className="mt-2 text-muted">
          You are signed in as {user.fullName} with {ROLE_LABELS[user.role]} access. That page needs a different
          role. If you think you need access, ask your administrator.
        </p>
        <Link href={homePathFor(user.role)} className="btn btn-primary mt-6">
          Go to your home page
        </Link>
      </div>
    </main>
  );
}
