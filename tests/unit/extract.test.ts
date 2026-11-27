import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { extractVisit, splitClauses } from '../../src/lib/core/extract.ts';

const TODAY = '2026-11-27'; // Friday

describe('the spec example', () => {
  const SPOKEN_WELL =
    'Today I visited Lakshmi. She is seven months pregnant. Her next antenatal check-up is due next week. I need to follow up with her on Monday.';
  // How browser speech recognition usually returns it: no punctuation.
  const SPOKEN_RAW =
    'today I visited Lakshmi she is seven months pregnant her next antenatal check-up is due next week I need to follow up with her on Monday';

  for (const [label, text] of [['punctuated', SPOKEN_WELL], ['unpunctuated speech', SPOKEN_RAW]] as const) {
    test(`extracts the record (${label})`, () => {
      const x = extractVisit(text, 'en-IN', TODAY);
      assert.equal(x.patientName.value, 'Lakshmi');
      assert.equal(x.patientName.status, 'found');
      assert.equal(x.visitType.value, 'antenatal');
      assert.equal(x.visitType.status, 'suggested');
      assert.deepEqual(x.visitDate, { value: TODAY, status: 'stated', candidates: [], evidence: x.visitDate.evidence });

      const stage = x.facts.find((f) => f.label === 'Pregnancy stage');
      assert.equal(stage?.value, '7 months');
      assert.ok(x.facts.every((f) => f.basis === 'reported'), 'extraction never marks a fact confirmed');

      const monday = x.followUps.find((f) => f.origin === 'stated');
      assert.equal(monday?.action, 'Follow up with Lakshmi on Monday');
      assert.deepEqual(monday?.due, { kind: 'exact', date: '2026-11-30' });

      // The check-up is "next week": suggested, but with no invented day.
      const checkUp = x.followUps.find((f) => f.origin === 'suggested');
      assert.match(checkUp?.action ?? '', /antenatal check-up/);
      assert.equal(checkUp?.due?.kind, 'vague');
    });
  }

  test('unpunctuated speech splits into separate statements', () => {
    assert.deepEqual(splitClauses(SPOKEN_RAW), [
      'today I visited Lakshmi',
      'she is seven months pregnant',
      'her next antenatal check-up is due next week',
      'I need to follow up with her on Monday',
    ]);
  });
});

describe('never invents', () => {
  test('a description with no name, type or measurements', () => {
    const x = extractVisit('Went to the house. Everyone is fine.', 'en-IN', TODAY);
    assert.equal(x.patientName.value, null);
    assert.equal(x.patientName.status, 'missing');
    assert.equal(x.visitType.value, null);
    assert.deepEqual(x.facts, []);
    assert.deepEqual(x.followUps, []);
    assert.equal(x.visitDate.status, 'assumed_today');
    assert.ok(x.reviewNotes.some((n) => n.includes('patient’s name')));
    assert.ok(x.reviewNotes.some((n) => n.includes('type of visit')));
    assert.ok(x.reviewNotes.some((n) => n.includes('not mentioned')));
  });

  test('measurements appear only when a number was said', () => {
    const none = extractVisit('Visited Kavya. Checked her BP and weight.', 'en-IN', TODAY);
    assert.equal(none.facts.find((f) => f.label === 'Blood pressure'), undefined);
    assert.equal(none.facts.find((f) => f.label === 'Weight'), undefined);

    const some = extractVisit('Visited Kavya. BP was 110/70 and weight 54 kg.', 'en-IN', TODAY);
    assert.equal(some.facts.find((f) => f.label === 'Blood pressure')?.value, '110/70 mmHg');
    assert.equal(some.facts.find((f) => f.label === 'Weight')?.value, '54 kg');
  });
});

describe('negation', () => {
  test('"no fever" is reported absent, cough is mentioned', () => {
    const x = extractVisit('Visited Meena. She has no fever but she has a cough.', 'en-IN', TODAY);
    assert.deepEqual(
      x.facts.filter((f) => ['fever', 'cough'].includes(f.value)).map((f) => [f.label, f.value]).sort(),
      [['Reported absent', 'fever'], ['Symptom mentioned', 'cough']],
    );
  });

  test('Hindi: बुखार नहीं है is reported absent', () => {
    const x = extractVisit('आज मैं रीता से मिली। उसे बुखार नहीं है।', 'hi-IN', TODAY);
    assert.equal(x.facts.find((f) => f.value === 'fever')?.label, 'Reported absent');
  });
});

describe('dates on follow-ups', () => {
  test('"next Monday" stays ambiguous and asks for confirmation', () => {
    const x = extractVisit('Visited Lakshmi. I will follow up next Monday.', 'en-IN', TODAY);
    assert.equal(x.followUps[0]?.due?.kind, 'ambiguous');
    assert.ok(x.reviewNotes.some((n) => n.startsWith('Confirm the date')));
  });

  test('a follow-up with no date has no due date and a review note', () => {
    const x = extractVisit('Visited Lakshmi. Need to check on her blood report.', 'en-IN', TODAY);
    assert.equal(x.followUps.length, 1);
    assert.equal(x.followUps[0]?.due, null);
    assert.ok(x.reviewNotes.some((n) => n.startsWith('No date for')));
  });

  test('the follow-up date is not used as the visit date', () => {
    const x = extractVisit('I need to follow up with Lakshmi tomorrow.', 'en-IN', TODAY);
    assert.equal(x.visitDate.status, 'assumed_today');
    assert.deepEqual(x.followUps[0]?.due, { kind: 'exact', date: '2026-11-28' });
  });

  test('a past visit date is read backwards', () => {
    const x = extractVisit('I visited Ravi yesterday. He is two years old.', 'en-IN', TODAY);
    assert.deepEqual([x.visitDate.value, x.visitDate.status], ['2026-11-26', 'stated']);
    assert.equal(x.facts.find((f) => f.label === 'Age')?.value, '2 year(s)');
  });
});

describe('names', () => {
  test('two different names are flagged for review', () => {
    const x = extractVisit('Visited Lakshmi and then met Sunita.', 'en-IN', TODAY);
    assert.equal(x.patientName.status, 'suggested');
    assert.ok(x.reviewNotes.some((n) => n.includes('More than one name')));
  });

  test('a lower-case name from speech is only suggested', () => {
    const x = extractVisit('visited lakshmi today', 'en-IN', TODAY);
    assert.equal(x.patientName.value, 'Lakshmi');
    assert.equal(x.patientName.status, 'suggested');
  });

  test('words like "house" are not names', () => {
    assert.equal(extractVisit('visited house number four', 'en-IN', TODAY).patientName.value, null);
  });
});

describe('Hindi and Kannada', () => {
  test('Hindi visit with follow-up', () => {
    const x = extractVisit('आज मैं सुनीता के घर गई। वह सात महीने की गर्भवती है। सोमवार को फिर से जाना है।', 'hi-IN', TODAY);
    assert.equal(x.patientName.value, 'सुनीता');
    assert.equal(x.visitType.value, 'antenatal');
    assert.equal(x.facts.find((f) => f.label === 'Pregnancy stage')?.value, 'सात महीने');
    assert.deepEqual(x.followUps[0]?.due, { kind: 'exact', date: '2026-11-30' });
    assert.equal(x.visitDate.status, 'stated');
  });

  test('Kannada visit with follow-up', () => {
    const x = extractVisit(
      'ಇಂದು ನಾನು ಲಕ್ಷ್ಮಿ ಅವರ ಮನೆಗೆ ಭೇಟಿ ನೀಡಿದೆ. ಅವರು 7 ತಿಂಗಳ ಗರ್ಭಿಣಿ. ಸೋಮವಾರದಂದು ಮತ್ತೆ ಭೇಟಿ ನೀಡಬೇಕು.',
      'kn-IN',
      TODAY,
    );
    assert.equal(x.patientName.value, 'ಲಕ್ಷ್ಮಿ');
    assert.equal(x.visitType.value, 'antenatal');
    assert.equal(x.facts.find((f) => f.label === 'Pregnancy stage')?.value, '7 ತಿಂಗಳು');
    assert.deepEqual(x.followUps[0]?.due, { kind: 'exact', date: '2026-11-30' });
  });
});
