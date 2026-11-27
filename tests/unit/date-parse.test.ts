import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { findDates, type DateResolution } from '../../src/lib/core/date-parse.ts';

const TODAY = '2026-11-27'; // Friday

function one(text: string, lang: 'en-IN' | 'hi-IN' | 'kn-IN' = 'en-IN', dir: 'future' | 'past' = 'future'): DateResolution {
  const found = findDates(text, lang, TODAY, dir);
  assert.equal(found.length, 1, `expected one date in "${text}", got ${JSON.stringify(found)}`);
  return found[0]!.resolution;
}

describe('English relative dates', () => {
  test('today, tomorrow, yesterday', () => {
    assert.deepEqual(one('I visited her today'), { kind: 'exact', date: '2026-11-27' });
    assert.deepEqual(one('come back tomorrow'), { kind: 'exact', date: '2026-11-28' });
    assert.deepEqual(one('she came yesterday', 'en-IN', 'past'), { kind: 'exact', date: '2026-11-26' });
  });

  test('"day after tomorrow" is not also read as "tomorrow"', () => {
    assert.deepEqual(one('visit again day after tomorrow'), { kind: 'exact', date: '2026-11-29' });
  });

  test('a plain weekday resolves to the coming one (the spec example)', () => {
    assert.deepEqual(one('I need to follow up with her on Monday'), { kind: 'exact', date: '2026-11-30' });
  });

  test('a weekday in the past resolves backwards', () => {
    assert.deepEqual(one('I visited her on Monday', 'en-IN', 'past'), { kind: 'exact', date: '2026-11-23' });
  });

  test('today’s own weekday is ambiguous', () => {
    const r = one('follow up on Friday');
    assert.equal(r.kind, 'ambiguous');
    assert.deepEqual(r.kind === 'ambiguous' && r.candidates, ['2026-11-27', '2026-12-04']);
  });

  test('"next Monday" is ambiguous, never silently chosen', () => {
    const r = one('follow up next Monday');
    assert.equal(r.kind, 'ambiguous');
    assert.deepEqual(r.kind === 'ambiguous' && r.candidates, ['2026-11-30', '2026-12-07']);
  });

  test('"next week" has no specific day', () => {
    assert.equal(one('her check-up is due next week').kind, 'vague');
  });

  test('in N days / weeks, with digits and words', () => {
    assert.deepEqual(one('see her in 3 days'), { kind: 'exact', date: '2026-11-30' });
    assert.deepEqual(one('see her in two weeks'), { kind: 'exact', date: '2026-12-11' });
    assert.deepEqual(one('revisit after a week'), { kind: 'exact', date: '2026-12-04' });
  });

  test('explicit day and month, rolling to next year when past', () => {
    assert.deepEqual(one('vaccination on 5th December'), { kind: 'exact', date: '2026-12-05' });
    assert.deepEqual(one('check-up on January 10'), { kind: 'exact', date: '2027-01-10' });
    assert.deepEqual(one('due on 3 March 2027'), { kind: 'exact', date: '2027-03-03' });
  });

  test('numeric dates are day/month, ambiguous when they could swap', () => {
    assert.deepEqual(one('come on 25/12'), { kind: 'exact', date: '2026-12-25' });
    const r = one('come on 5/12');
    assert.equal(r.kind, 'ambiguous');
    assert.deepEqual(r.kind === 'ambiguous' && r.candidates, ['2026-12-05', '2027-05-12']);
  });

  test('invalid dates are ignored, not invented', () => {
    assert.equal(findDates('on 31 February', 'en-IN', TODAY, 'future').length, 0);
  });

  test('a sentence with no date yields nothing', () => {
    assert.equal(findDates('She is seven months pregnant.', 'en-IN', TODAY, 'future').length, 0);
  });
});

describe('Hindi', () => {
  test('आज is today', () => {
    assert.deepEqual(one('आज मैं लक्ष्मी के घर गई', 'hi-IN', 'past'), { kind: 'exact', date: '2026-11-27' });
  });

  test('कल is ambiguous: tomorrow or yesterday', () => {
    const r = one('कल फॉलो अप करना है', 'hi-IN');
    assert.equal(r.kind, 'ambiguous');
    assert.deepEqual(r.kind === 'ambiguous' && r.candidates, ['2026-11-28', '2026-11-26']);
  });

  test('कल inside another word is not a date', () => {
    assert.equal(findDates('वह घर से निकला', 'hi-IN', TODAY, 'future').length, 0);
    assert.equal(findDates('दूसरा विकल्प देखें', 'hi-IN', TODAY, 'future').length, 0);
  });

  test('weekday, अगले weekday, and N दिन बाद', () => {
    assert.deepEqual(one('सोमवार को फिर जाना है', 'hi-IN'), { kind: 'exact', date: '2026-11-30' });
    assert.equal(one('अगले सोमवार को', 'hi-IN').kind, 'ambiguous');
    assert.deepEqual(one('३ दिन बाद', 'hi-IN'), { kind: 'exact', date: '2026-11-30' });
    assert.deepEqual(one('दो दिन में', 'hi-IN'), { kind: 'exact', date: '2026-11-29' });
  });
});

describe('Kannada', () => {
  test('ನಾಳೆ is tomorrow and ಇಂದು is today', () => {
    assert.deepEqual(one('ನಾಳೆ ಮತ್ತೆ ಭೇಟಿ', 'kn-IN'), { kind: 'exact', date: '2026-11-28' });
    assert.deepEqual(one('ಇಂದು ಭೇಟಿ ನೀಡಿದೆ', 'kn-IN', 'past'), { kind: 'exact', date: '2026-11-27' });
  });

  test('weekday with a case ending still matches', () => {
    assert.deepEqual(one('ಸೋಮವಾರದಂದು ಮತ್ತೆ ಭೇಟಿ', 'kn-IN'), { kind: 'exact', date: '2026-11-30' });
  });

  test('Kannada digits are read', () => {
    assert.deepEqual(one('೩ ದಿನಗಳ ನಂತರ', 'kn-IN'), { kind: 'exact', date: '2026-11-30' });
  });
});
