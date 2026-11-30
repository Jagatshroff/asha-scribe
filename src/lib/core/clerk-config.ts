// Clerk keys are read at request time (not inlined at build), so one Docker
// image works with any Clerk application, and the app still starts and
// explains itself when no keys are set.
export function clerkKeys() {
  return {
    publishableKey: process.env.CLERK_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    secretKey: process.env.CLERK_SECRET_KEY,
  };
}

export function clerkConfigured(): boolean {
  const { publishableKey, secretKey } = clerkKeys();
  return Boolean(publishableKey?.startsWith('pk_') && secretKey?.startsWith('sk_'));
}
