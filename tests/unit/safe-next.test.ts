import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeNext } from '../../src/lib/core/safe-next.ts';

test('same-site paths are kept', () => {
  assert.equal(safeNext('/visits/123'), '/visits/123');
  assert.equal(safeNext('/follow-ups?status=overdue#top'), '/follow-ups?status=overdue#top');
});

test('off-site targets are refused (F-01 regression)', () => {
  for (const v of [
    '/\\evil.example/phish', // browsers read "\" as "/"
    '//evil.example',
    '/\\/evil.example',
    'https://evil.example',
    'javascript:alert(1)',
    '/\t/evil.example',
    '/%5cevil.example',
    ' /visits',
    '',
    null,
    42,
  ]) {
    const r = safeNext(v);
    assert.ok(r === null || (r.startsWith('/') && !r.startsWith('//')), `${JSON.stringify(v)} -> ${r}`);
    if (typeof v === 'string' && /evil/.test(v)) assert.ok(r === null || !/^\/\/|^\/\\/.test(r), String(r));
  }
  assert.equal(safeNext('/\\evil.example/phish'), null);
  assert.equal(safeNext('//evil.example'), null);
  assert.equal(safeNext('https://evil.example'), null);
});
