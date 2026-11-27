import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { extractVisit } from '../../src/lib/core/extract.ts';
import { blockingProblems, buildDraft, draftToPayload } from '../../src/lib/core/draft.ts';
import { visitSaveSchema } from '../../src/lib/core/visit-schema.ts';

const TODAY = '2026-11-27';
const TEXT = 'Today I visited Lakshmi. She is seven months pregnant. Her next antenatal check-up is due next week. I need to follow up with her on Monday.';

describe('draft', () => {
  test('only exact dates are filled in; vague ones block saving until chosen', () => {
    const draft = buildDraft(extractVisit(TEXT, 'en-IN', TODAY), TEXT);
    const monday = draft.followUps.find((f) => f.origin === 'stated');
    const checkUp = draft.followUps.find((f) => f.origin === 'suggested');
    assert.equal(monday?.dueDate, '2026-11-30');
    assert.equal(checkUp?.dueDate, '');
    assert.equal(checkUp?.hint?.kind, 'vague');
    assert.ok(blockingProblems(draft).some((p) => p.includes('Choose a date for')));

    // Choosing a date clears the block.
    checkUp!.dueDate = '2026-12-02';
    assert.deepEqual(blockingProblems(draft), []);
  });

  test('a missing name and type block saving', () => {
    const draft = buildDraft(extractVisit('Went to the house.', 'en-IN', TODAY), 'Went to the house.');
    const problems = blockingProblems(draft);
    assert.ok(problems.includes('Enter the patient’s name.'));
    assert.ok(problems.includes('Choose the type of visit.'));
  });

  test('a reviewed draft produces a payload the server accepts; blank rows are dropped', () => {
    const draft = buildDraft(extractVisit(TEXT, 'en-IN', TODAY), TEXT);
    draft.followUps.find((f) => f.origin === 'suggested')!.dueDate = '2026-12-02';
    draft.facts.push({ key: 'x', label: '', value: '', basis: 'reported', evidence: null });
    draft.followUps.push({ key: 'y', action: '  ', dueDate: '', hint: null, origin: 'added', evidence: null });
    const payload = draftToPayload(draft, {
      clientRequestId: '3f0c8a52-6a1e-4b8e-9f3e-2f1d7f0e9a11',
      originalTranscript: TEXT,
      language: 'en-IN',
      inputMethod: 'text',
      confirmed: true,
    });
    const r = visitSaveSchema(TODAY).safeParse(payload);
    assert.equal(r.success, true, r.success ? '' : JSON.stringify(r.error.issues));
    assert.equal(payload.followUps.length, 2);
    assert.ok(payload.facts.every((f) => f.label));
  });
});
