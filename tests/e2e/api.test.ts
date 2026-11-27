// The phone app's JSON API, against a running server (BASE_URL) with the
// demo seed loaded. Checks the core flow and the security rules.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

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

async function login(email: string, password: string) {
  const r = await call('/auth/login', { body: { email, password } });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body.token as string;
}

test('sign-in rejects a wrong password with one generic message', async () => {
  const r = await call('/auth/login', { body: { email: 'asha1@demo.asha-scribe.test', password: 'wrong-password' } });
  assert.equal(r.status, 401);
  assert.equal(r.body.error, 'The email or password is incorrect.');
});

test('every data route needs a bearer token; a cookie alone is refused', async () => {
  assert.equal((await call('/dashboard')).status, 401);
  const token = await login('asha1@demo.asha-scribe.test', 'demo-worker-pass');
  const cookieOnly = await call('/dashboard', { headers: { cookie: `asha_session=${token}` } });
  assert.equal(cookieOnly.status, 401, 'cookie-only API calls must fail (no CSRF)');
});

test('worker flow: extract, save once, see it, complete and reopen a follow-up', async () => {
  const token = await login('asha1@demo.asha-scribe.test', 'demo-worker-pass');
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
  const other = await login('asha2@demo.asha-scribe.test', 'demo-worker-pass');
  assert.equal((await call(`/visits/${first.body.visitId}`, { token: other })).status, 404);
  assert.equal((await call(`/follow-ups/${fu.id}/complete`, { token: other, method: 'POST' })).status, 404);
});

test('supervisors and admins are refused the worker API', async () => {
  const sup = await login('supervisor@demo.asha-scribe.test', 'demo-supervisor-pass');
  assert.equal((await call('/dashboard', { token: sup })).status, 403);
  const adm = await login('admin@demo.asha-scribe.test', 'demo-admin-pass');
  assert.equal((await call('/visits', { token: adm })).status, 403);
});

test('sign-out kills the token at once', async () => {
  const token = await login('asha1@demo.asha-scribe.test', 'demo-worker-pass');
  assert.equal((await call('/me', { token })).status, 200);
  await call('/auth/logout', { token, method: 'POST' });
  assert.equal((await call('/me', { token })).status, 401);
});

test('cross-origin access only for allow-listed origins', async () => {
  const evil = await call('/auth/login', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } });
  assert.equal(evil.headers.get('access-control-allow-origin'), null);
});
