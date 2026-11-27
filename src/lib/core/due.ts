import { daysBetween, formatShort, type CalendarDate } from './dates.ts';

export type DueTone = 'overdue' | 'pending' | 'done' | 'neutral';

// Plain-language due label, relative to today's date in India.
export function dueLabel(
  dueDate: CalendarDate | null,
  status: 'pending' | 'completed',
  today: CalendarDate,
): { text: string; tone: DueTone } {
  if (status === 'completed') return { text: 'Done', tone: 'done' };
  if (!dueDate) return { text: 'No due date', tone: 'neutral' };
  const d = daysBetween(today, dueDate);
  if (d < 0) return { text: d === -1 ? 'Overdue by 1 day' : `Overdue by ${-d} days`, tone: 'overdue' };
  if (d === 0) return { text: 'Due today', tone: 'pending' };
  if (d === 1) return { text: 'Due tomorrow', tone: 'pending' };
  if (d < 7) return { text: `Due in ${d} days (${formatShort(dueDate)})`, tone: 'pending' };
  return { text: `Due ${formatShort(dueDate)}`, tone: 'pending' };
}
