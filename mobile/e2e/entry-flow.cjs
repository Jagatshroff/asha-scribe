// Entry flow: welcome -> Next -> onboarding -> sign in -> home.
// Needs the server on :3100 and the web build on :8081.
const { chromium } = require('playwright');
const S = process.argv[2] ?? '.';
let pass = 0, fail = 0;
async function codeIfAsked(p){ await p.getByText(/Check your email|^Hello,/).first().waitFor({timeout:25000}); if(await p.getByText('Check your email').isVisible()){ await p.getByLabel('Code').fill('424242'); await p.getByRole('button',{name:'Continue'}).click(); } }
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); // fresh storage = first launch
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));

  await p.goto('http://localhost:8081/');
  await p.getByText('Welcome to ASHA Scribe').waitFor({ timeout: 15000 });
  ok(new URL(p.url()).pathname === '/welcome', 'welcome screen appears on first launch');
  await p.screenshot({ path: `${S}/flow-1-welcome.png` });

  await p.getByRole('button', { name: 'Next' }).click();
  await p.getByText('Step 1 of 3').waitFor();
  ok(new URL(p.url()).pathname === '/onboarding', 'Next redirects to onboarding');
  await p.screenshot({ path: `${S}/flow-2-onboarding.png` });
  await p.getByRole('button', { name: 'Next' }).click();
  await p.getByText('Step 2 of 3').waitFor();
  await p.getByRole('button', { name: 'Back' }).click();
  await p.getByText('Step 1 of 3').waitFor();
  ok(true, 'onboarding Back works');
  await p.getByRole('button', { name: 'Next' }).click();
  await p.getByRole('button', { name: 'Next' }).click();
  await p.getByRole('button', { name: 'Continue to sign in' }).click();

  await p.getByLabel('Password').waitFor();
  ok(new URL(p.url()).pathname === '/login', 'sign-in follows onboarding');
  await p.screenshot({ path: `${S}/flow-3-signin.png` });
  await p.getByLabel('Email').fill('asha1+clerk_test@example.com');
  await p.getByLabel('Password').fill('demo-worker-pass');
  const srv = p.getByLabel(/server/i); if (await srv.count()) await srv.fill('http://localhost:3100');
  await p.getByRole('button', { name: /sign in/i }).click();
  await codeIfAsked(p);
  await p.getByText(/^Hello,/).waitFor({ timeout: 15000 });
  ok(new URL(p.url()).pathname === '/', 'home loads after successful sign-in (no pricing step)');
  await p.screenshot({ path: `${S}/flow-4-home.png` });

  // Later launches skip the intro.
  await p.reload();
  await p.getByText(/^Hello,/).waitFor({ timeout: 15000 });
  ok(true, 'signed-in relaunch goes straight to home');
  // Sign out (Clerk session cookies and storage), keep the intro flag.
  await ctx.clearCookies();
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k !== 'asha.introSeen') localStorage.removeItem(k); });
  const p2 = await ctx.newPage();
  await p2.goto('http://localhost:8081/');
  await p2.getByLabel('Password').waitFor({ timeout: 15000 });
  ok(new URL(p2.url()).pathname === '/login', 'signed-out relaunch goes straight to sign-in (intro skipped)');

  // A deep link to a protected screen while signed out goes to sign-in, not welcome.
  await p2.goto('http://localhost:8081/visits');
  await p2.getByLabel('Password').waitFor({ timeout: 15000 });
  ok(new URL(p2.url()).pathname === '/login', 'signed-out deep link goes to sign-in');

  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
