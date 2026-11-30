// The phone app's JSON API, against a running server (BASE_URL) with the
// demo seed loaded. Checks the core flow and the security rules.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { clerkSession, clerkToken, revokeSession } from './clerk.ts';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';

async function call(path: string, opts: { method?: string; token?: string; body?: unknown; headers?: Record<string, string> } = {}) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method: opts.method ?? (opts.body ? 'POST' : 'GET'),
    headers: {
      ...(opts.body ? { 'content-type': 'application/json' } : {}),
      ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}),
      ...opts.headers,
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    redirect: 'manual',
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

// Passwords are checked by Clerk; the API sees only Clerk session tokens.
const login = (email: string, _password?: string) => clerkToken(email);

test('a tampered or foreign token is refused', async () => {
  const token = await login('asha1+clerk_test@example.com');
  const [h, p, s] = token.split('.');
  const claims = JSON.parse(Buffer.from(p!, 'base64url').toString());
  const forged = `${h}.${Buffer.from(JSON.stringify({ ...claims, sub: 'user_forged000000' })).toString('base64url')}.${s}`;
  assert.equal((await call('/me', { token: forged })).status, 401);
  assert.equal((await call('/me', { token: token.slice(0, -2) + 'xx' })).status, 401);
  assert.equal((await call('/me', { token: 'not-a-real-token-at-all-xxxxxxxxxx' })).status, 401);
});

test('every data route needs a bearer token; a cookie alone is refused', async () => {
  assert.equal((await call('/dashboard')).status, 401);
  const token = await login('asha1+clerk_test@example.com', 'demo-worker-pass');
  const cookieOnly = await call('/dashboard', { headers: { cookie: `__session=${token}` } });
  assert.equal(cookieOnly.status, 401, 'cookie-only API calls must fail (no CSRF)');
});

test('worker flow: extract, save once, see it, complete and reopen a follow-up', async () => {
  const token = await login('asha1+clerk_test@example.com', 'demo-worker-pass');
  const me = await call('/me', { token });
  assert.equal(me.body.user.role, 'asha_worker');

  const text = 'Today I visited Meena. She is six months pregnant. I need to follow up with her tomorrow.';
  const ex = await call('/extract', { token, body: { text, language: 'en-IN' } });
  assert.equal(ex.status, 200);
  assert.equal(ex.body.extraction.patientName.value, 'Meena');
  const due = ex.body.extraction.followUps[0].due;
  assert.equal(due.kind, 'exact');

  const payload = {
    clientRequestId: randomUUID(),
    patientName: 'Meena (synthetic)',
    visitDate: ex.body.today,
    visitType: 'antenatal',
    notes: text,
    facts: [{ label: 'Pregnancy stage', value: '6 months', basis: 'reported' }],
    followUps: [{ action: 'Follow up with Meena', dueDate: due.date }],
    originalTranscript: text,
    language: 'en-IN',
    inputMethod: 'text',
    confirmed: true,
  };
  const unconfirmed = await call('/visits', { token, body: { ...payload, confirmed: false } });
  assert.equal(unconfirmed.status, 422, 'saving needs explicit confirmation');

  const first = await call('/visits', { token, body: payload });
  assert.equal(first.status, 201);
  const again = await call('/visits', { token, body: payload });
  assert.equal(again.status, 200);
  assert.equal(again.body.visitId, first.body.visitId, 'a retried save returns the same visit');

  const detail = await call(`/visits/${first.body.visitId}`, { token });
  assert.equal(detail.body.visit.followUps.length, 1);
  const fu = detail.body.visit.followUps[0];
  assert.equal(fu.dueText, 'Due tomorrow');

  assert.equal((await call(`/follow-ups/${fu.id}/complete`, { token, method: 'POST' })).status, 200);
  const done = await call('/follow-ups?status=completed', { token });
  assert.ok(done.body.followUps.some((x: { id: string }) => x.id === fu.id));
  assert.equal((await call(`/follow-ups/${fu.id}/reopen`, { token, method: 'POST' })).status, 200);

  // Another worker cannot read or change it.
  const other = await login('asha2+clerk_test@example.com', 'demo-worker-pass');
  assert.equal((await call(`/visits/${first.body.visitId}`, { token: other })).status, 404);
  assert.equal((await call(`/follow-ups/${fu.id}/complete`, { token: other, method: 'POST' })).status, 404);
});

test('supervisors and admins are refused the worker API', async () => {
  const sup = await login('supervisor+clerk_test@example.com', 'demo-supervisor-pass');
  assert.equal((await call('/dashboard', { token: sup })).status, 403);
  const adm = await login('admin+clerk_test@example.com', 'demo-admin-pass');
  assert.equal((await call('/visits', { token: adm })).status, 403);
});

test('a revoked Clerk session is refused once its token expires (at most 60 s)', { timeout: 120_000 }, async () => {
  const { sessionId, token } = await clerkSession('asha1+clerk_test@example.com');
  assert.equal((await call('/me', { token })).status, 200);
  await revokeSession(sessionId);
  const t0 = Date.now();
  let status = 200;
  while (status === 200 && Date.now() - t0 < 90_000) {
    await new Promise((r) => setTimeout(r, 5000));
    status = (await call('/me', { token })).status;
  }
  assert.equal(status, 401, 'revoked session still accepted after 90 s');
});

test('cross-origin access only for allow-listed origins', async () => {
  const evil = await call('/me', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } });
  assert.equal(evil.headers.get('access-control-allow-origin'), null);
});
