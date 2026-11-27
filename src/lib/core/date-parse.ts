// Finds date expressions in a sentence and resolves them against today's date
// in India. Anything that could mean more than one day is returned as
// 'ambiguous' with candidates, and anything without a specific day as
// 'vague', so the person confirms the date instead of the app guessing.

import { addDays, makeDate, nextWeekdayAfter, weekdayOf, type CalendarDate } from './dates.ts';
import type { Language } from './languages.ts';

export type Direction = 'future' | 'past';

export type DateResolution =
  | { kind: 'exact'; date: CalendarDate }
  | { kind: 'ambiguous'; candidates: CalendarDate[]; reason: string }
  | { kind: 'vague'; reason: string };

export type DateMention = { text: string; index: number; resolution: DateResolution };

type Rule = {
  re: RegExp;
  resolve: (m: RegExpExecArray, today: CalendarDate, dir: Direction) => DateResolution | null;
};

// ---- numbers -------------------------------------------------------------

const EN_NUMBERS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fourteen: 14, fifteen: 15,
  twenty: 20, thirty: 30,
};
const HI_NUMBERS: Record<string, number> = {
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6,
  'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'पंद्रह': 15,
};
const KN_NUMBERS: Record<string, number> = {
  'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4, 'ಐದು': 5, 'ಆರು': 6, 'ಏಳು': 7,
  'ಎಂಟು': 8, 'ಒಂಬತ್ತು': 9, 'ಹತ್ತು': 10, 'ಹದಿನೈದು': 15,
};

// Devanagari and Kannada digits to ASCII.
export function normaliseDigits(text: string): string {
  return text
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[೦-೯]/g, (d) => String(d.charCodeAt(0) - 0x0ce6));
}

function toNumber(token: string): number | null {
  const t = token.toLowerCase();
  if (/^\d{1,3}$/.test(t)) return Number(t);
  return EN_NUMBERS[t] ?? HI_NUMBERS[token] ?? KN_NUMBERS[token] ?? null;
}

// ---- weekdays and months ---------------------------------------------------

const EN_WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const HI_WEEKDAYS: Record<string, number> = {
  'रविवार': 0, 'इतवार': 0, 'सोमवार': 1, 'मंगलवार': 2, 'बुधवार': 3,
  'गुरुवार': 4, 'बृहस्पतिवार': 4, 'वीरवार': 4, 'शुक्रवार': 5, 'शनिवार': 6,
};
const KN_WEEKDAYS: Record<string, number> = {
  'ಭಾನುವಾರ': 0, 'ಸೋಮವಾರ': 1, 'ಮಂಗಳವಾರ': 2, 'ಬುಧವಾರ': 3,
  'ಗುರುವಾರ': 4, 'ಶುಕ್ರವಾರ': 5, 'ಶನಿವಾರ': 6,
};
const EN_MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9,
  september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

const EN_WEEKDAY_ALT = EN_WEEKDAYS.join('|');
const EN_MONTH_ALT = Object.keys(EN_MONTHS).sort((a, b) => b.length - a.length).join('|');
const HI_WEEKDAY_ALT = Object.keys(HI_WEEKDAYS).join('|');
const KN_WEEKDAY_ALT = Object.keys(KN_WEEKDAYS).join('|');
const EN_NUMBER_ALT = `\\d{1,3}|${Object.keys(EN_NUMBERS).join('|')}`;
const HI_NUMBER_ALT = `\\d{1,3}|${Object.keys(HI_NUMBERS).join('|')}`;
const KN_NUMBER_ALT = `\\d{1,3}|${Object.keys(KN_NUMBERS).join('|')}`;

// ---- shared resolvers ------------------------------------------------------

// The previous occurrence strictly before `from`.
function previousWeekdayBefore(from: CalendarDate, weekday: number): CalendarDate {
  const delta = (weekdayOf(from) - weekday + 7) % 7 || 7;
  return addDays(from, -delta);
}

// A bare or "this" weekday: unambiguous unless today is that weekday.
function plainWeekday(weekday: number, today: CalendarDate, dir: Direction): DateResolution {
  if (weekdayOf(today) === weekday) {
    const other = dir === 'future' ? addDays(today, 7) : addDays(today, -7);
    return { kind: 'ambiguous', candidates: [today, other], reason: 'Today is that weekday. Choose today or the same day a week away.' };
  }
  return {
    kind: 'exact',
    date: dir === 'future' ? nextWeekdayAfter(today, weekday) : previousWeekdayBefore(today, weekday),
  };
}

// "Next Monday" can mean the coming Monday or the Monday after it.
function nextWeekday(weekday: number, today: CalendarDate): DateResolution {
  const coming = nextWeekdayAfter(today, weekday);
  return {
    kind: 'ambiguous',
    candidates: [coming, addDays(coming, 7)],
    reason: '“Next” can mean the coming one or the one after it.',
  };
}

function offsetDays(n: number | null, unitDays: number, today: CalendarDate, dir: Direction): DateResolution | null {
  if (n === null || n < 0 || n > 365) return null;
  return { kind: 'exact', date: addDays(today, (dir === 'future' ? 1 : -1) * n * unitDays) };
}

function dayMonth(day: number, month: number, year: number | null, today: CalendarDate, dir: Direction): DateResolution | null {
  if (year !== null) {
    const d = makeDate(year < 100 ? 2000 + year : year, month, day);
    return d ? { kind: 'exact', date: d } : null;
  }
  const thisYear = Number(today.slice(0, 4));
  const sameYear = makeDate(thisYear, month, day);
  if (!sameYear) return null;
  if (dir === 'future') {
    return { kind: 'exact', date: sameYear >= today ? sameYear : makeDate(thisYear + 1, month, day) ?? sameYear };
  }
  return { kind: 'exact', date: sameYear <= today ? sameYear : makeDate(thisYear - 1, month, day) ?? sameYear };
}

const VAGUE_WEEK = 'No specific day was mentioned. Choose a date.';

// \b does not work for Indic scripts, so word edges are explicit. Without
// them "कल" would match inside ordinary words such as "निकला".
const LETTER = '[\\p{L}\\p{M}]';
// A whole word: no letter immediately before or after.
const word = (p: string) => new RegExp(`(?<!${LETTER})(?:${p})(?!${LETTER})`, 'gu');
// A word start: Kannada attaches case endings (ಸೋಮವಾರದಂದು = "on Monday").
const wordStart = (p: string) => new RegExp(`(?<!${LETTER})(?:${p})`, 'gu');

// ---- rules per language ------------------------------------------------------

const EN_RULES: Rule[] = [
  { re: /\bday after tomorrow\b/gi, resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, 2) }) },
  { re: /\bday before yesterday\b/gi, resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, -2) }) },
  { re: /\btomorrow\b/gi, resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, 1) }) },
  { re: /\byesterday\b/gi, resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, -1) }) },
  { re: /\b(?:today|tonight|this morning|this afternoon|this evening)\b/gi, resolve: (_m, t) => ({ kind: 'exact', date: t }) },
  {
    re: new RegExp(`\\b(?:in|after|within)\\s+(${EN_NUMBER_ALT})\\s+(day|days|week|weeks)\\b`, 'gi'),
    resolve: (m, t) => offsetDays(toNumber(m[1]!), m[2]!.toLowerCase().startsWith('week') ? 7 : 1, t, 'future'),
  },
  {
    re: new RegExp(`\\b(${EN_NUMBER_ALT})\\s+(day|days|week|weeks)\\s+ago\\b`, 'gi'),
    resolve: (m, t) => offsetDays(toNumber(m[1]!), m[2]!.toLowerCase().startsWith('week') ? 7 : 1, t, 'past'),
  },
  {
    re: new RegExp(`\\bnext\\s+(${EN_WEEKDAY_ALT})\\b`, 'gi'),
    resolve: (m, t) => nextWeekday(EN_WEEKDAYS.indexOf(m[1]!.toLowerCase()), t),
  },
  {
    re: new RegExp(`\\blast\\s+(${EN_WEEKDAY_ALT})\\b`, 'gi'),
    resolve: (m, t) => plainWeekday(EN_WEEKDAYS.indexOf(m[1]!.toLowerCase()), t, 'past'),
  },
  {
    re: new RegExp(`\\b(?:this\\s+|coming\\s+|on\\s+)?(${EN_WEEKDAY_ALT})\\b`, 'gi'),
    resolve: (m, t, dir) => plainWeekday(EN_WEEKDAYS.indexOf(m[1]!.toLowerCase()), t, dir),
  },
  { re: /\b(?:next|coming)\s+week\b/gi, resolve: () => ({ kind: 'vague', reason: VAGUE_WEEK }) },
  { re: /\bthis\s+week\b/gi, resolve: () => ({ kind: 'vague', reason: VAGUE_WEEK }) },
  { re: /\bnext\s+month\b/gi, resolve: () => ({ kind: 'vague', reason: 'No specific day was mentioned. Choose a date.' }) },
  {
    re: new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${EN_MONTH_ALT})\\b\\.?(?:,?\\s+(\\d{4}))?`, 'gi'),
    resolve: (m, t, dir) => dayMonth(Number(m[1]), EN_MONTHS[m[2]!.toLowerCase()]!, m[3] ? Number(m[3]) : null, t, dir),
  },
  {
    re: new RegExp(`\\b(${EN_MONTH_ALT})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4}))?`, 'gi'),
    resolve: (m, t, dir) => dayMonth(Number(m[2]), EN_MONTHS[m[1]!.toLowerCase()]!, m[3] ? Number(m[3]) : null, t, dir),
  },
];

const NUMERIC_RULE: Rule = {
  // Day/month, as dates are usually written in India.
  re: /\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/g,
  resolve: (m, t, dir) => {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const year = m[3] ? Number(m[3]) : null;
    const dm = dayMonth(a, b, year, t, dir);
    if (a !== b && a <= 12 && b <= 12) {
      const md = dayMonth(b, a, year, t, dir);
      if (dm?.kind === 'exact' && md?.kind === 'exact') {
        return { kind: 'ambiguous', candidates: [dm.date, md.date], reason: 'Day and month could be swapped. Read as day/month first.' };
      }
    }
    return dm;
  },
};

const HI_RULES: Rule[] = [
  { re: word('आज'), resolve: (_m, t) => ({ kind: 'exact', date: t }) },
  {
    // "कल" means both yesterday and tomorrow.
    re: word('कल'),
    resolve: (_m, t, dir) => ({
      kind: 'ambiguous',
      candidates: dir === 'future' ? [addDays(t, 1), addDays(t, -1)] : [addDays(t, -1), addDays(t, 1)],
      reason: '“कल” can mean tomorrow or yesterday.',
    }),
  },
  {
    re: word('परसों'),
    resolve: (_m, t, dir) => ({
      kind: 'ambiguous',
      candidates: dir === 'future' ? [addDays(t, 2), addDays(t, -2)] : [addDays(t, -2), addDays(t, 2)],
      reason: '“परसों” can mean two days ahead or two days ago.',
    }),
  },
  {
    re: word(`(${HI_NUMBER_ALT})\\s*(दिन|हफ्ते|हफ़्ते|सप्ताह)\\s*(?:में|बाद)`),
    resolve: (m, t) => offsetDays(toNumber(m[1]!), m[2] === 'दिन' ? 1 : 7, t, 'future'),
  },
  { re: word(`अगले\\s+(${HI_WEEKDAY_ALT})`), resolve: (m, t) => nextWeekday(HI_WEEKDAYS[m[1]!]!, t) },
  { re: word('अगले\\s+(?:हफ्ते|हफ़्ते|सप्ताह)'), resolve: () => ({ kind: 'vague', reason: VAGUE_WEEK }) },
  { re: word(`(${HI_WEEKDAY_ALT})`), resolve: (m, t, dir) => plainWeekday(HI_WEEKDAYS[m[1]!]!, t, dir) },
];

const KN_RULES: Rule[] = [
  { re: wordStart('ನಾಡಿದ್ದು'), resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, 2) }) },
  { re: wordStart('ಇಂದು|ಈವತ್ತು|ಇವತ್ತು'), resolve: (_m, t) => ({ kind: 'exact', date: t }) },
  { re: wordStart('ನಾಳೆ'), resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, 1) }) },
  { re: wordStart('ನಿನ್ನೆ'), resolve: (_m, t) => ({ kind: 'exact', date: addDays(t, -1) }) },
  {
    re: wordStart(`(${KN_NUMBER_ALT})\\s*(ದಿನಗಳ|ದಿನದ|ವಾರಗಳ|ವಾರದ)\\s*(?:ನಂತರ|ಬಳಿಕ)`),
    resolve: (m, t) => offsetDays(toNumber(m[1]!), m[2]!.startsWith('ವಾರ') ? 7 : 1, t, 'future'),
  },
  { re: wordStart(`ಮುಂದಿನ\\s+(${KN_WEEKDAY_ALT})`), resolve: (m, t) => nextWeekday(KN_WEEKDAYS[m[1]!]!, t) },
  { re: wordStart('ಮುಂದಿನ\\s+ವಾರ'), resolve: () => ({ kind: 'vague', reason: VAGUE_WEEK }) },
  { re: wordStart(`(${KN_WEEKDAY_ALT})`), resolve: (m, t, dir) => plainWeekday(KN_WEEKDAYS[m[1]!]!, t, dir) },
];

// English words often appear in Hindi and Kannada speech, so their rules
// always run too.
function rulesFor(lang: Language): Rule[] {
  if (lang === 'hi-IN') return [...HI_RULES, ...EN_RULES, NUMERIC_RULE];
  if (lang === 'kn-IN') return [...KN_RULES, ...EN_RULES, NUMERIC_RULE];
  return [...EN_RULES, NUMERIC_RULE];
}

// Returns non-overlapping mentions in reading order. Rules are listed longest
// phrase first, and a span already claimed by an earlier rule is skipped, so
// "day after tomorrow" is not also read as "tomorrow".
export function findDates(text: string, lang: Language, today: CalendarDate, dir: Direction): DateMention[] {
  const source = normaliseDigits(text);
  const claimed: Array<[number, number]> = [];
  const out: DateMention[] = [];
  for (const rule of rulesFor(lang)) {
    rule.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.re.exec(source)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (m[0].length === 0) {
        rule.re.lastIndex += 1;
        continue;
      }
      if (claimed.some(([s, e]) => start < e && end > s)) continue;
      const resolution = rule.resolve(m, today, dir);
      if (!resolution) continue;
      claimed.push([start, end]);
      out.push({ text: m[0].trim(), index: start, resolution });
    }
  }
  return out.sort((a, b) => a.index - b.index);
}
