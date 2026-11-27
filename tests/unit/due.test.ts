import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueLabel } from '../../src/lib/core/due.ts';

const T = '2026-11-27';

test('due labels relative to today in India', () => {
  assert.deepEqual(dueLabel('2026-11-25', 'pending', T), { text: 'Overdue by 2 days', tone: 'overdue' });
  assert.deepEqual(dueLabel('2026-11-26', 'pending', T), { text: 'Overdue by 1 day', tone: 'overdue' });
  assert.deepEqual(dueLabel('2026-11-27', 'pending', T), { text: 'Due today', tone: 'pending' });
  assert.deepEqual(dueLabel('2026-11-28', 'pending', T), { text: 'Due tomorrow', tone: 'pending' });
  assert.deepEqual(dueLabel('2026-11-30', 'pending', T), { text: 'Due in 3 days (30 Nov)', tone: 'pending' });
  assert.deepEqual(dueLabel('2026-12-20', 'pending', T), { text: 'Due 20 Dec', tone: 'pending' });
  assert.deepEqual(dueLabel(null, 'pending', T), { text: 'No due date', tone: 'neutral' });
});

test('a completed task is never overdue', () => {
  assert.deepEqual(dueLabel('2026-11-01', 'completed', T), { text: 'Done', tone: 'done' });
});
