// Calendar dates as 'YYYY-MM-DD' strings in India time (Asia/Kolkata).
// Arithmetic runs on UTC midnights, which have no daylight-saving shifts,
// so adding days is exact.

export type CalendarDate = string;

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function todayInIndia(now: Date = new Date()): CalendarDate {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function isCalendarDate(value: unknown): value is CalendarDate {
  if (typeof value !== 'string') return false;
  const m = ISO.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d;
}

function toUtc(date: CalendarDate): Date {
  const m = ISO.exec(date);
  if (!m) throw new RangeError(`Not a calendar date: ${date}`);
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function fromUtc(t: Date): CalendarDate {
  return t.toISOString().slice(0, 10);
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  const t = toUtc(date);
  t.setUTCDate(t.getUTCDate() + days);
  return fromUtc(t);
}

// 0 = Sunday … 6 = Saturday.
export function weekdayOf(date: CalendarDate): number {
  return toUtc(date).getUTCDay();
}

export function daysBetween(from: CalendarDate, to: CalendarDate): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000);
}

// The first date strictly after `from` that falls on `weekday`.
export function nextWeekdayAfter(from: CalendarDate, weekday: number): CalendarDate {
  const delta = (weekday - weekdayOf(from) + 7) % 7 || 7;
  return addDays(from, delta);
}

export function makeDate(year: number, month: number, day: number): CalendarDate | null {
  const candidate = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return isCalendarDate(candidate) ? candidate : null;
}

const WEEKDAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// "Monday, 1 December 2026"
export function formatLong(date: CalendarDate): string {
  const t = toUtc(date);
  return `${WEEKDAY_NAMES_EN[t.getUTCDay()]}, ${t.getUTCDate()} ${MONTH_NAMES_EN[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
}

// "1 Dec"
export function formatShort(date: CalendarDate): string {
  const t = toUtc(date);
  return `${t.getUTCDate()} ${MONTH_NAMES_EN[t.getUTCMonth()]!.slice(0, 3)}`;
}
