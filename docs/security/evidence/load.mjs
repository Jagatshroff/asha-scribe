// Progressive load test. Each virtual user = one synthetic worker.
const BASE = 'http://localhost:3200/api/v1';
const stages = (process.argv[2] ?? '10,25,50,100').split(',').map(Number);
const STAGE_S = Number(process.argv[3] ?? 40);
const think = () => new Promise((r) => setTimeout(r, 1000 + Math.random() * 2000));
const pct = (a, p) => (a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor((p / 100) * a.length))] : 0);
async function call(m, name, path, token, body) {
  const t = performance.now();
  try {
    const r = await fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
    const data = await r.json().catch(() => null);
    (m[name] ??= { lat: [], ok: 0, err: 0, codes: {} }).lat.push(performance.now() - t);
    if (r.ok) m[name].ok++; else { m[name].err++; m[name].codes[r.status] = (m[name].codes[r.status] ?? 0) + 1; }
    return data;
  } catch (e) { (m[name] ??= { lat: [], ok: 0, err: 0, codes: {} }).err++; m[name].codes.net = (m[name].codes.net ?? 0) + 1; return null; }
}
async function login(i) {
  const r = await fetch(BASE + '/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.77.${i >> 8}.${i & 255}` }, body: JSON.stringify({ email: `load${i}@load.asha-scribe.test`, password: 'load-test-pass-1' }) });
  return (await r.json()).token;
}
async function vu(i, token, until, m) {
  await new Promise((r) => setTimeout(r, Math.random() * 3000)); // stagger
  while (Date.now() < until) {
    await call(m, 'GET /dashboard', '/dashboard', token); await think();
    if (Date.now() >= until) break;
    const fu = await call(m, 'GET /follow-ups', '/follow-ups?status=overdue', token); await think();
    await call(m, 'GET /visits?q', `/visits?q=Patient%20${1 + (i % 90)}`, token); await think();
    const text = `Today I visited Lakshmi. She is seven months pregnant. I need to follow up with her on Monday.`;
    const ex = await call(m, 'POST /extract', '/extract', token, { text, language: 'en-IN' }); await think();
    await call(m, 'POST /visits', '/visits', token, { clientRequestId: crypto.randomUUID(), patientName: 'Lakshmi (synthetic)', visitDate: ex?.today ?? '2026-11-30', visitType: 'antenatal', notes: text, facts: [], followUps: [{ action: 'Antenatal check-up', dueDate: null }], originalTranscript: text, language: 'en-IN', inputMethod: 'text', confirmed: true });
    await think();
    const f = fu?.followUps?.[Math.floor(Math.random() * (fu?.followUps?.length ?? 1))];
    if (f) { await call(m, 'POST complete', `/follow-ups/${f.id}/complete`, token, {}); await think(); }
  }
}
const tokens = [];
for (let i = 1; i <= Math.max(...stages); i++) tokens.push(await login(i));
console.log(`signed in ${tokens.filter(Boolean).length} workers`);
const results = [];
for (const n of stages) {
  const m = {}; const t0 = Date.now(); const until = t0 + STAGE_S * 1000;
  await Promise.all(tokens.slice(0, n).map((tk, i) => vu(i + 1, tk, until, m)));
  const secs = (Date.now() - t0) / 1000;
  const all = Object.values(m).flatMap((x) => x.lat); const ok = Object.values(m).reduce((s, x) => s + x.ok, 0); const err = Object.values(m).reduce((s, x) => s + x.err, 0);
  const row = { vus: n, seconds: +secs.toFixed(1), requests: ok + err, rps: +((ok + err) / secs).toFixed(1), errorPct: +((100 * err) / Math.max(1, ok + err)).toFixed(2),
    p50: +pct([...all], 50).toFixed(0), p95: +pct([...all], 95).toFixed(0), p99: +pct([...all], 99).toFixed(0),
    endpoints: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { n: v.lat.length, p50: +pct([...v.lat], 50).toFixed(0), p95: +pct([...v.lat], 95).toFixed(0), err: v.err, codes: v.codes }])) };
  results.push(row);
  console.log(JSON.stringify(row));
  if (row.errorPct > 1 || row.p95 > 2000) { console.log(`STOP: stage ${n} unstable (errors ${row.errorPct}%, p95 ${row.p95} ms)`); break; }
  await new Promise((r) => setTimeout(r, 5000));
}
await import('node:fs').then((fs) => fs.writeFileSync(process.env.OUT, JSON.stringify(results, null, 2)));
