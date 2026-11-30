// Real Clerk session tokens for the demo users, via Clerk's Backend API on
// the development instance. Needs CLERK_SECRET_KEY (or a proxy that injects
// it) and, behind an HTTPS proxy, NODE_USE_ENV_PROXY=1.
const KEY = process.env.CLERK_SECRET_KEY ?? '';

async function clerk(method: string, path: string, body?: unknown) {
  const r = await fetch(`https://api.clerk.com/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`Clerk ${method} ${path}: ${r.status} ${JSON.stringify(data?.errors ?? data)}`);
  return data;
}

export async function clerkSession(email: string): Promise<{ sessionId: string; token: string }> {
  const users = await clerk('GET', `/users?email_address=${encodeURIComponent(email)}`);
  if (!users[0]) throw new Error(`No Clerk user for ${email}; run scripts/clerk-import.sh`);
  const session = await clerk('POST', '/sessions', { user_id: users[0].id });
  const { jwt } = await clerk('POST', `/sessions/${session.id}/tokens`, {});
  return { sessionId: session.id, token: jwt };
}

export const clerkToken = async (email: string) => (await clerkSession(email)).token;

export async function revokeSession(sessionId: string) {
  await clerk('POST', `/sessions/${sessionId}/revoke`);
}

// A fresh Clerk user for one test run. This Clerk instance requires a phone
// number, so each gets one of Clerk's reserved test numbers (+1 555 555 01xx).
export async function createClerkUser(email: string, fullName: string): Promise<string> {
  const [first, ...rest] = fullName.split(' ');
  for (let attempt = 0; attempt < 8; attempt++) {
    const phone = `+1555555${String(110 + Math.floor(Math.random() * 90)).padStart(4, '0')}`;
    try {
      const u = await clerk('POST', '/users', {
        email_address: [email],
        phone_number: [phone],
        first_name: first,
        last_name: rest.join(' ') || undefined,
        password: `e2e-${crypto.randomUUID()}`,
        skip_password_checks: true,
      });
      return u.id as string;
    } catch (e) {
      if (!/phone_number|form_identifier_exists/.test(String(e))) throw e;
    }
  }
  throw new Error('Could not find a free Clerk test phone number');
}

export async function deleteClerkUser(id: string) {
  await clerk('DELETE', `/users/${id}`);
}
