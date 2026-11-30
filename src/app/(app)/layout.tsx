import Link from 'next/link';
import { SignOutButton } from '@clerk/nextjs';
import { Icon } from '@/components/Icon.tsx';
import { BottomNav, TopNav, type NavItem } from '@/components/NavLinks.tsx';
import { Toaster } from '@/components/Toast.tsx';
import { requireUser } from '@/lib/server/dal.ts';
import { homePathFor, ROLE_LABELS, type Role } from '@/lib/core/roles.ts';

const NAV: Record<Role, NavItem[]> = {
  asha_worker: [
    { href: '/dashboard', label: 'Home', icon: 'home' },
    { href: '/visits/new', label: 'Record', icon: 'mic' },
    { href: '/visits', label: 'Visits', icon: 'list' },
    { href: '/follow-ups', label: 'Follow-ups', icon: 'check' },
    { href: '/summary', label: 'Today', icon: 'calendar' },
  ],
  supervisor: [
    { href: '/supervisor', label: 'Workers', icon: 'users' },
    { href: '/profile', label: 'Profile', icon: 'user' },
  ],
  admin: [
    { href: '/admin', label: 'Users', icon: 'shield' },
    { href: '/profile', label: 'Profile', icon: 'user' },
  ],
};

// Every page in this group needs a session the database accepts. The menu
// follows the role the database reports, not anything the browser sends.
export default async function AppLayout({ children }: LayoutProps<'/'>) {
  const user = await requireUser();
  const items = NAV[user.role];
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="app-bar app-bar-top sticky top-0 z-10">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <Link href={homePathFor(user.role)} className="flex items-center gap-2 font-bold">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-sm text-white"
            >
              AS
            </span>
            <span>ASHA Scribe</span>
          </Link>
          <TopNav items={items} />
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/profile"
              className="flex min-h-12 items-center gap-2 rounded-lg px-2 text-sm leading-tight hover:bg-canvas"
              aria-label={`Profile: ${user.fullName}, ${ROLE_LABELS[user.role]}`}
            >
              <Icon name="user" />
              <span className="hidden text-right sm:block">
                <span className="block font-semibold">{user.fullName}</span>
                <span className="block text-muted">{ROLE_LABELS[user.role]}</span>
              </span>
            </Link>
            <SignOutButton redirectUrl="/login">
              <button type="button" className="btn btn-secondary px-3" aria-label="Sign out">
                <Icon name="logout" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </SignOutButton>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      <BottomNav items={items} />
      <Toaster />
    </div>
  );
}
