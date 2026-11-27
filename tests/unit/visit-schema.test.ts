import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { extractVisit } from '../../src/lib/core/extract.ts';
import { extractionSchema, visitSaveSchema } from '../../src/lib/core/visit-schema.ts';

const TODAY = '2026-11-27';

const valid = () => ({
  clientRequestId: '3f0c8a52-6a1e-4b8e-9f3e-2f1d7f0e9a11',
  patientName: 'Lakshmi',
  visitDate: TODAY,
  visitType: 'antenatal' as const,
  notes: 'Synthetic test record.',
  facts: [{ label: 'Pregnancy stage', value: '7 months', basis: 'reported' as const }],
  followUps: [{ action: 'Follow up with Lakshmi', dueDate: '2026-11-30' }],
  originalTranscript: 'Today I visited Lakshmi.',
  language: 'en-IN' as const,
  inputMethod: 'voice' as const,
  confirmed: true as const,
});

const issues = (input: unknown) => {
  const r = visitSaveSchema(TODAY).safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};

describe('extraction output schema', () => {
  test('real extractor output passes', () => {
    const x = extractVisit('Today I visited Lakshmi. She is seven months pregnant. I need to follow up with her on Monday.', 'en-IN', TODAY);
    assert.equal(extractionSchema.safeParse(x).success, true);
  });

  test('a fact claiming to be confirmed is rejected', () => {
    const x = extractVisit('Visited Lakshmi. BP was 110/70.', 'en-IN', TODAY);
    const tampered = { ...x, facts: x.facts.map((f) => ({ ...f, basis: 'confirmed' })) };
    assert.equal(extractionSchema.safeParse(tampered).success, false);
  });

  test('unknown fields are rejected', () => {
    const x = extractVisit('Visited Lakshmi.', 'en-IN', TODAY);
    assert.equal(extractionSchema.safeParse({ ...x, diagnosis: 'anaemia' }).success, false);
  });
});

describe('save schema', () => {
  test('a reviewed, confirmed record passes', () => {
    assert.deepEqual(issues(valid()), []);
  });

  test('requires explicit confirmation', () => {
    assert.ok(issues({ ...valid(), confirmed: false }).some((m) => m.startsWith('confirmed')));
    const unconfirmed: Partial<ReturnType<typeof valid>> = valid();
    delete unconfirmed.confirmed;
    assert.ok(issues(unconfirmed).some((m) => m.startsWith('confirmed')));
  });

  test('rejects a future visit date and an invalid date', () => {
    assert.ok(issues({ ...valid(), visitDate: '2026-11-28' }).some((m) => m.includes('future')));
    assert.ok(issues({ ...valid(), visitDate: '2026-02-30' }).length > 0);
  });

  test('rejects a follow-up due before the visit', () => {
    assert.ok(issues({ ...valid(), followUps: [{ action: 'x', dueDate: '2026-11-20' }] }).some((m) => m.includes('before the visit')));
  });

  test('rejects duplicate follow-ups', () => {
    const f = { action: 'Follow up with Lakshmi', dueDate: null };
    assert.ok(issues({ ...valid(), followUps: [f, { ...f, action: 'follow up  with lakshmi' }] }).some((m) => m.includes('twice')));
  });

  test('rejects fields that are not part of a visit', () => {
    assert.ok(issues({ ...valid(), workerId: 'someone-else' }).length > 0);
  });

  test('rejects a missing patient name and an unknown visit type', () => {
    assert.ok(issues({ ...valid(), patientName: '   ' }).some((m) => m.startsWith('patientName')));
    assert.ok(issues({ ...valid(), visitType: 'diagnosis' }).some((m) => m.startsWith('visitType')));
  });
});
