import Link from 'next/link';
import { requireUser } from '@/lib/server/dal.ts';
import { ROLE_LABELS } from '@/lib/core/roles.ts';
import { ProfileForm } from './ProfileForm.tsx';

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Your profile</h1>

      <section className="card space-y-3" aria-labelledby="account-heading">
        <h2 id="account-heading" className="text-lg font-bold">
          Account
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Email</dt>
            <dd className="font-semibold break-all">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Access</dt>
            <dd className="font-semibold">{ROLE_LABELS[user.role]}</dd>
          </div>
        </dl>
        <p className="field-hint">Only an administrator can change your access level.</p>
      </section>

      <section className="card" aria-labelledby="details-heading">
        <h2 id="details-heading" className="mb-4 text-lg font-bold">
          Your details
        </h2>
        <ProfileForm fullName={user.fullName} language={user.language} />
      </section>

      <p className="text-sm text-muted">
        Read{' '}
        <Link href="/privacy" className="font-semibold text-brand-strong underline">
          what ASHA Scribe stores and why
        </Link>
        .
      </p>
    </div>
  );
}
