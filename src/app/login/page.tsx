import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell.tsx';
import { getCurrentUser } from '@/lib/server/dal.ts';
import { homePathFor } from '@/lib/core/roles.ts';
import { LoginForm } from './LoginForm.tsx';

const REASONS: Record<string, { tone: 'ok' | 'warn'; text: string }> = {
  expired: { tone: 'warn', text: 'Your session has ended. Sign in again to continue.' },
  signed_out: { tone: 'ok', text: 'You have signed out.' },
};

export default async function LoginPage(props: PageProps<'/login'>) {
  const params = await props.searchParams;
  // Only a session the database accepts counts; a stale cookie does not.
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));

  const reason = typeof params.reason === 'string' ? REASONS[params.reason] : undefined;
  const next = typeof params.next === 'string' ? params.next : null;

  return (
    <AuthShell title="Sign in" subtitle="Record visits and keep track of follow-ups.">
      {reason && (
        <p className={`notice ${reason.tone === 'ok' ? 'notice-ok' : 'notice-warn'} mb-4`} role="status">
          {reason.text}
        </p>
      )}
      <LoginForm next={next} />
    </AuthShell>
  );
}
