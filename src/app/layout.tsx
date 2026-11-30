import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { clerkConfigured, clerkKeys } from '@/lib/core/clerk-config.ts';
import './globals.css';

export const metadata: Metadata = {
  title: 'ASHA Scribe',
  description: 'Voice-first visit records and follow-up tasks for ASHA workers.',
};

// Clerk keys are read per request (see clerk-config.ts), so no page is
// prerendered at build time.
export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b6e4f',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full antialiased">
        {clerkConfigured() ? (
          <ClerkProvider
            publishableKey={clerkKeys().publishableKey}
            signInUrl="/login"
            signUpUrl="/signup"
            signInFallbackRedirectUrl="/"
            signUpFallbackRedirectUrl="/"
            afterSignOutUrl="/login"
            appearance={{
              variables: { colorPrimary: '#0b6e4f', borderRadius: '0.75rem' },
              // One rounded outer box. The inner panel is flat, so its own
              // corners and shadow no longer float over the grey footer.
              elements: {
                cardBox: {
                  borderRadius: '1.25rem',
                  boxShadow: '0 8px 24px rgba(16, 34, 27, 0.08)',
                  border: '1px solid #d5e2dc',
                },
                card: { borderRadius: 0, boxShadow: 'none', borderBottom: '1px solid #d5e2dc' },
                footer: { borderRadius: 0 },
              },
            }}
          >
            {children}
          </ClerkProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
