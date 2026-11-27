import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clientKeyFrom, LoginGuard } from '../../src/lib/core/login-guard.ts';

const hdr = (h: Record<string, string>) => (n: string) => h[n] ?? null;

test('client-set X-Forwarded-For is ignored without a trusted proxy', () => {
  assert.equal(clientKeyFrom(hdr({ 'x-forwarded-for': '1.2.3.4' }), false), 'direct');
  assert.equal(clientKeyFrom(hdr({ 'x-forwarded-for': '9.9.9.9' }), false), 'direct');
});

test('behind a trusted proxy only the rightmost hop counts', () => {
  assert.equal(clientKeyFrom(hdr({ 'x-forwarded-for': 'spoofed, 203.0.113.7' }), true), '203.0.113.7');
  assert.equal(clientKeyFrom(hdr({ 'x-real-ip': '198.51.100.2' }), true), '198.51.100.2');
});

test('rotating a spoofed header does not bypass the limit', () => {
  const g = new LoginGuard(() => 0);
  let blocked = 0;
  for (let i = 0; i < 320; i++) {
    const client = clientKeyFrom(hdr({ 'x-forwarded-for': `10.0.${i}.1` }), false);
    if (g.check(`user${i}@x.test`, client) > 0) blocked++;
  }
  assert.equal(blocked, 20);
});

test('an attacker on another device cannot lock out the owner', () => {
  const g = new LoginGuard(() => 0);
  for (let i = 0; i < 10; i++) g.check('asha@x.test', '203.0.113.66');
  assert.ok(g.check('asha@x.test', '203.0.113.66') > 0, 'attacker is blocked');
  assert.equal(g.check('asha@x.test', '198.51.100.5'), 0, 'owner can still sign in');
});

test('guessing one account from many devices is still capped', () => {
  const g = new LoginGuard(() => 0);
  let blocked = 0;
  for (let i = 0; i < 40; i++) if (g.check('asha@x.test', `10.1.${i}.1`) > 0) blocked++;
  assert.equal(blocked, 10);
});

test('the window resets after 15 minutes and success clears device failures', () => {
  let t = 0;
  const g = new LoginGuard(() => t);
  for (let i = 0; i < 6; i++) g.check('a@x.test', 'd1');
  assert.ok(g.check('a@x.test', 'd1') > 0);
  t = 15 * 60_000;
  assert.equal(g.check('a@x.test', 'd1'), 0);
  for (let i = 0; i < 3; i++) g.check('b@x.test', 'd2');
  g.succeeded('b@x.test', 'd2');
  for (let i = 0; i < 4; i++) assert.equal(g.check('b@x.test', 'd2'), 0);
});
