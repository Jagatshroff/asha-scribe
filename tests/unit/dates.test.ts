import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  daysBetween,
  formatLong,
  isCalendarDate,
  makeDate,
  nextWeekdayAfter,
  todayInIndia,
  weekdayOf,
} from '../../src/lib/core/dates.ts';

describe('todayInIndia', () => {
  test('uses India time, not UTC', () => {
    // 20:00 UTC on 27 Nov is 01:30 on 28 Nov in India.
    assert.equal(todayInIndia(new Date('2026-11-27T20:00:00Z')), '2026-11-28');
    // 18:29 UTC is 23:59 in India, still the same day.
    assert.equal(todayInIndia(new Date('2026-11-27T18:29:00Z')), '2026-11-27');
  });
});

describe('calendar arithmetic', () => {
  test('addDays crosses month and year ends', () => {
    assert.equal(addDays('2026-11-30', 1), '2026-12-01');
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(addDays('2026-03-01', -1), '2026-02-28');
    assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  });

  test('weekdayOf and nextWeekdayAfter', () => {
    assert.equal(weekdayOf('2026-11-27'), 5); // Friday
    assert.equal(nextWeekdayAfter('2026-11-27', 1), '2026-11-30'); // next Monday
    assert.equal(nextWeekdayAfter('2026-11-27', 5), '2026-12-04'); // strictly after
  });

  test('daysBetween', () => {
    assert.equal(daysBetween('2026-11-27', '2026-12-04'), 7);
    assert.equal(daysBetween('2026-12-04', '2026-11-27'), -7);
  });

  test('validates real dates only', () => {
    assert.equal(isCalendarDate('2026-02-29'), false);
    assert.equal(isCalendarDate('2028-02-29'), true);
    assert.equal(isCalendarDate('2026-13-01'), false);
    assert.equal(isCalendarDate('27-11-2026'), false);
    assert.equal(makeDate(2026, 4, 31), null);
  });

  test('formatLong', () => {
    assert.equal(formatLong('2026-11-30'), 'Monday, 30 November 2026');
  });
});
