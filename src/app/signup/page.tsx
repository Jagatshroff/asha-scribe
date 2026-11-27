import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell.tsx';
import { getCurrentUser } from '@/lib/server/dal.ts';
import { homePathFor } from '@/lib/core/roles.ts';
import { SignupForm } from './SignupForm.tsx';

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return (
    <AuthShell title="Create your account" subtitle="For ASHA workers recording household visits.">
      <SignupForm />
    </AuthShell>
  );
}
