// End-to-end: the core worker journey and cross-worker isolation, in a real
// browser against a running server.
// Needs: a running app (BASE_URL, default http://localhost:3000), the demo
// seed, and Playwright with Chromium (npm i -D playwright && npx playwright install chromium).

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
type PW = typeof import('playwright');
let pw: PW;
try {
  pw = require('playwright') as PW;
} catch {
  console.log('Playwright is not installed; skipping end-to-end tests.');
  process.exit(0);
}

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const stamp = Date.now();
let browser: Awaited<ReturnType<PW['chromium']['launch']>>;

async function signUp(label: string) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/signup`);
  await page.fill('#fullName', `${label} (synthetic)`);
  await page.fill('#email', `${label}.${stamp}@e2e.asha-scribe.test`);
  await page.fill('#password', 'correct-horse-battery');
  await page.click('button[type=submit]');
  await page.waitForURL(/\/dashboard/);
  return page;
}

before(async () => {
  browser = await pw.chromium.launch();
});
after(async () => {
  await browser?.close();
});

test('worker journey: describe, review, confirm, save, follow up, track', async () => {
  const a = await signUp('e2e-worker-a');

  await a.goto(`${BASE}/visits/new`);
  await a.click('text=Fill in the example (synthetic)');
  await a.click('button:has-text("Continue to review")');
  await a.waitForSelector('#patientName');
  assert.equal(await a.inputValue('#patientName'), 'Lakshmi');
  assert.equal(await a.inputValue('#visitType'), 'antenatal');

  const save = a.locator('button:has-text("Save visit")');
  assert.ok(await save.isDisabled(), 'save must wait for review');
  await a.check('input[type=checkbox]');
  // Resolve every ambiguous date. How many there are depends on the day the
  // test runs (on a Monday, "on Monday" is ambiguous too).
  while ((await a.locator('button:has-text("Save without a date")').count()) > 0) {
    await a.locator('button:has-text("Save without a date")').first().click();
  }
  assert.ok(await save.isEnabled());
  // Two clicks before React can disable the button: one visit only.
  await save.evaluate((b: HTMLButtonElement) => {
    b.click();
    b.click();
  });
  await a.waitForURL(/\/visits\/[0-9a-f-]{36}\?saved=1/);
  const visitUrl = a.url().split('?')[0]!;

  await a.goto(`${BASE}/visits`);
  assert.equal(await a.locator('main ul > li').count(), 1);

  await a.goto(`${BASE}/dashboard`);
  const toDo = Number(await a.locator('a.card', { hasText: 'Follow-ups to do' }).locator('p.tabular').textContent());
  assert.equal(toDo, 2);

  await a.goto(`${BASE}/follow-ups`);
  await a.locator('li', { hasText: 'Follow up with Lakshmi on Monday' }).locator('button:has-text("Mark done")').click();
  await a.waitForFunction(() => document.querySelectorAll('main ul > li').length === 1);

  await a.goto(`${BASE}/dashboard`);
  const after = Number(await a.locator('a.card', { hasText: 'Follow-ups to do' }).locator('p.tabular').textContent());
  assert.equal(after, 1, 'dashboard reflects the completed task');

  // Another worker cannot open this visit.
  const b = await signUp('e2e-worker-b');
  const resp = await b.goto(visitUrl);
  assert.equal(resp?.status(), 404);
});

test('a supervisor sees only assigned workers', async () => {
  const ctx = await browser.newContext();
  const s = await ctx.newPage();
  await s.goto(`${BASE}/login`);
  await s.fill('#email', 'supervisor@demo.asha-scribe.test');
  await s.fill('#password', 'demo-supervisor-pass');
  await s.click('button[type=submit]');
  await s.waitForURL(/\/supervisor/);
  const text = (await s.textContent('main')) ?? '';
  assert.ok(text.includes('Sunita Devi'));
  assert.ok(!text.includes('Rekha Yadav'), 'unassigned worker must not appear');
  await s.goto(`${BASE}/visits/new`);
  assert.ok(s.url().endsWith('/forbidden'));
});
