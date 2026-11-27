'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon.tsx';

export type NavItem = { href: string; label: string; icon: IconName };

function isActive(pathname: string, href: string): boolean {
  if (href === '/visits') return pathname === '/visits' || /^\/visits\/(?!new)/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Top links on wide screens.
export function TopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden gap-1 md:flex">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`rounded-lg px-3 py-2 font-semibold ${
              active ? 'bg-brand-soft text-brand-strong' : 'text-muted hover:text-ink'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Bottom tab bar on phones, within thumb reach.
export function BottomNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="app-bar fixed inset-x-0 bottom-0 z-20 border-t border-line md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="mx-auto flex max-w-xl">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
                  active ? "text-brand-strong after:absolute after:inset-x-6 after:top-0 after:h-[3px] after:rounded-b after:bg-brand after:content-['']" : 'text-muted'
                }`}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
