// Rule-based extraction of a visit record from a spoken or typed description.
//
// Safety rules this module follows:
// - It never invents. A name, visit type or date that was not said is
//   returned as missing, and the review screen asks the person for it.
// - Every fact is marked 'reported'. Only the person reviewing can mark a
//   fact as confirmed.
// - "no fever" is recorded as reported absent, never as fever.
// - A date that could mean more than one day is returned with candidates
//   for the person to choose from.
// - It records only words that were said. It does not diagnose, interpret
//   or recommend anything.

import { findDates, normaliseDigits, type DateResolution } from './date-parse.ts';
import type { CalendarDate } from './dates.ts';
import type { Language } from './languages.ts';
import type { VisitType } from './visit-types.ts';

export type FieldStatus = 'found' | 'suggested' | 'missing';

export type ExtractedFact = {
  label: string;
  value: string;
  // Extraction only ever reports. The reviewer may upgrade to 'confirmed'.
  basis: 'reported';
  evidence: string;
};

export type ExtractedFollowUp = {
  action: string;
  due: DateResolution | null;
  evidence: string;
  origin: 'stated' | 'suggested';
};

export type Extraction = {
  engine: 'rules-v1';
  patientName: { value: string | null; status: FieldStatus; evidence: string | null };
  visitType: { value: VisitType | null; status: FieldStatus; evidence: string | null };
  visitDate: {
    value: CalendarDate | null;
    status: 'stated' | 'assumed_today' | 'ambiguous';
    candidates: CalendarDate[];
    evidence: string | null;
  };
  facts: ExtractedFact[];
  followUps: ExtractedFollowUp[];
  reviewNotes: string[];
};

// ---------------------------------------------------------------------------
// Clauses. Speech recognition rarely adds punctuation, so a whole visit can
// arrive as one run-on sentence. Splitting at conjunctions and at phrases
// that start a new statement keeps each date with its own statement.
// ---------------------------------------------------------------------------

const EN_BREAKS =
  /\s+(?=(?:i (?:need|have|will|must|should|want)|she (?:is|was|has|had|said|told|says)|he (?:is|was|has|had|said|told|says)|her (?:next|last|baby|child|son|daughter|husband)|his (?:next|last)|the (?:baby|child)|next (?:visit|check)|please)\b)/gi;
const CONJUNCTIONS = /\s*(?:[,;]|\band\b|\bbut\b|\balso\b|\bthen\b|\bso\b|\s+और\s+|\s+लेकिन\s+|\s+तथा\s+|\s+ಮತ್ತು\s+|\s+ಆದರೆ\s+)\s*/gi;

export function splitClauses(text: string): string[] {
  return normaliseDigits(text)
    .split(/(?<=[.!?।])\s+|\n+/)
    .flatMap((sentence) => sentence.replace(EN_BREAKS, '\n').split('\n'))
    .flatMap((part) => part.split(CONJUNCTIONS))
    .map((c) => c.replace(/[.!?।]+$/, '').trim())
    .filter((c) => c.length > 0);
}

// ---------------------------------------------------------------------------
// Patient name
// ---------------------------------------------------------------------------

const NAME_STOP = new Set([
  'today', 'yesterday', 'tomorrow', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'she', 'he', 'her', 'him', 'his', 'them', 'they', 'the', 'a', 'an', 'i', 'we', 'my', 'our', 'their',
  'house', 'home', 'family', 'village', 'anganwadi', 'school', 'centre', 'center', 'hospital', 'clinic',
  'phc', 'chc', 'again', 'there', 'patient', 'mother', 'baby', 'child', 'woman', 'lady', 'doctor', 'dr',
  'उनके', 'उसके', 'मैं', 'हम', 'आज', 'कल', 'उन', 'वह', 'वो', 'मेरे', 'ಇಂದು', 'ಅವರ', 'ನಾನು', 'ಅವಳು', 'ಅವನು',
]);

const TITLE = '(?:(?:Mrs|Ms|Mr|Smt|Shri|Shrimati|Kumari)\\.?\\s+)?';
const CAP_NAME = '([A-Z][a-z]+(?:\\s+[A-Z][a-z]+){0,2})';
const VISIT_VERB = '(?:visited|visit(?:ed)? to|met|saw|checked on|went to see|home visit (?:to|for)|meeting with)';

type NameHit = { name: string; evidence: string; certain: boolean };

function cleanName(raw: string): string | null {
  const words = raw.trim().split(/\s+/);
  // Drop trailing words that are not part of a name ("Lakshmi Today").
  while (words.length > 0 && NAME_STOP.has(words[words.length - 1]!.toLowerCase())) words.pop();
  if (words.length === 0 || NAME_STOP.has(words[0]!.toLowerCase())) return null;
  const name = words.join(' ');
  return name.length >= 2 && name.length <= 60 ? name : null;
}

function capitalise(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function findNames(original: string, lang: Language): NameHit[] {
  // Name patterns are case-sensitive (names are capitalised), so lower-case
  // the visit verbs first; otherwise "Visited Lakshmi" at the start of a
  // sentence would be missed.
  const text = original.replace(new RegExp(`\\b${VISIT_VERB}\\b`, 'gi'), (v) => v.toLowerCase());
  const hits: NameHit[] = [];
  const add = (raw: string | undefined, evidence: string, certain: boolean) => {
    const name = raw ? cleanName(raw) : null;
    if (name) hits.push({ name, evidence: evidence.trim(), certain });
  };

  // Capitalised name after a visit verb: "visited Lakshmi", "met Mrs Sunita Devi".
  for (const m of text.matchAll(new RegExp(`\\b${VISIT_VERB}\\s+${TITLE}${CAP_NAME}`, 'g'))) add(m[1], m[0], true);
  // "Lakshmi's house"
  for (const m of text.matchAll(new RegExp(`\\b${CAP_NAME}'s\\s+(?:house|home|place)`, 'g'))) add(m[1], m[0], true);
  // "her name is Lakshmi"
  for (const m of text.matchAll(new RegExp(`\\b(?:her|his|the patient's|patient)\\s+name\\s+is\\s+${CAP_NAME}`, 'gi'))) {
    add(m[1], m[0], /^[A-Z]/.test(m[1] ?? ''));
  }
  // Speech recognition may return lower case: suggest, never assert.
  if (hits.length === 0) {
    for (const m of text.matchAll(new RegExp(`\\b${VISIT_VERB}\\s+([a-z]{3,20})\\b`, 'gi'))) {
      if (m[1] && !NAME_STOP.has(m[1].toLowerCase())) add(capitalise(m[1]), m[0], false);
    }
  }

  const L = '[\\p{L}\\p{M}]+';
  if (lang === 'hi-IN') {
    for (const m of text.matchAll(new RegExp(`(${L})\\s+(?:जी\\s+)?(?:के\\s+घर|से\\s+मिल)`, 'gu'))) add(m[1], m[0], true);
    for (const m of text.matchAll(new RegExp(`(?:नाम|नाम है)\\s+(${L})`, 'gu'))) add(m[1], m[0], true);
  }
  if (lang === 'kn-IN') {
    for (const m of text.matchAll(new RegExp(`(${L})\\s+(?:ಅವರ\\s+ಮನೆಗೆ|ಅವರನ್ನು\\s+ಭೇಟಿ|ಮನೆಗೆ\\s+ಭೇಟಿ)`, 'gu'))) add(m[1], m[0], true);
  }
  return hits;
}

// ---------------------------------------------------------------------------
// Visit type. A suggestion from the words used; the person always confirms.
// ---------------------------------------------------------------------------

const VISIT_TYPE_CUES: Array<[VisitType, RegExp]> = [
  ['postnatal', /\b(?:delivered|gave birth|post[\s-]?natal|pnc|after (?:the )?delivery)\b|प्रसव के बाद|डिलीवरी|ಹೆರಿಗೆ ನಂತರ/i],
  ['antenatal', /\b(?:pregnant|pregnancy|ante[\s-]?natal|anc|prenatal|expecting)\b|गर्भवती|गर्भावस्था|ಗರ್ಭಿಣಿ/i],
  ['immunisation', /\b(?:vaccin\w*|immuni[sz]\w*|bcg|polio|dpt|pentavalent|measles|mr dose)\b|टीका|टीकाकरण|ಲಸಿಕೆ/i],
  ['child_health', /\b(?:child|baby|infant|newborn|toddler|kid)\b|बच्चा|बच्चे|शिशु|ಮಗು|ಶಿಶು/i],
];

// ---------------------------------------------------------------------------
// Facts. Only words that were said, each marked 'reported'.
// ---------------------------------------------------------------------------

const NUM = '(\\d{1,3}(?:\\.\\d)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
const NUM_WORDS: Record<string, string> = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7',
  eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12',
};
const n = (raw: string) => NUM_WORDS[raw.toLowerCase()] ?? raw;

type FactRule = { re: RegExp; fact: (m: RegExpMatchArray) => { label: string; value: string } };

const FACT_RULES: FactRule[] = [
  { re: new RegExp(`\\b${NUM}\\s+months?\\s+pregnant\\b`, 'i'), fact: (m) => ({ label: 'Pregnancy stage', value: `${n(m[1]!)} months` }) },
  { re: new RegExp(`\\b${NUM}\\s+weeks?\\s+pregnant\\b`, 'i'), fact: (m) => ({ label: 'Pregnancy stage', value: `${n(m[1]!)} weeks` }) },
  { re: new RegExp(`\\b${NUM}[\\s-]+(day|week|month|year)s?[\\s-]+old\\b`, 'i'), fact: (m) => ({ label: 'Age', value: `${n(m[1]!)} ${m[2]!.toLowerCase()}(s)` }) },
  { re: /\b(?:bp|blood pressure)\s*(?:is|was|of|:)?\s*(\d{2,3})\s*(?:\/|over|by)\s*(\d{2,3})\b/i, fact: (m) => ({ label: 'Blood pressure', value: `${m[1]}/${m[2]} mmHg` }) },
  { re: /\bweigh(?:t|s|ed)?\s*(?:is|was|of|:)?\s*(\d{1,3}(?:\.\d{1,2})?)\s*(kg|kgs|kilos?|kilograms?)\b/i, fact: (m) => ({ label: 'Weight', value: `${m[1]} kg` }) },
  { re: /\b(?:hb|haemoglobin|hemoglobin)\s*(?:level\s*)?(?:is|was|of|:)?\s*(\d{1,2}(?:\.\d)?)\b/i, fact: (m) => ({ label: 'Haemoglobin', value: `${m[1]} g/dL` }) },
  { re: /\b(?:temperature|temp)\s*(?:is|was|of|:)?\s*(\d{2,3}(?:\.\d)?)\s*(?:°|degrees?)?\s*([fc])?\b/i, fact: (m) => ({ label: 'Temperature', value: `${m[1]}${m[2] ? ` °${m[2].toUpperCase()}` : ''}` }) },
  { re: /\b(?:delivered|gave birth)\b/i, fact: () => ({ label: 'Delivery', value: 'Delivery mentioned' }) },
  { re: /(\d{1,2}|एक|दो|तीन|चार|पांच|पाँच|छह|सात|आठ|नौ)\s*(?:महीने|माह)\s*(?:की\s+)?गर्भवती/u, fact: (m) => ({ label: 'Pregnancy stage', value: `${m[1]} महीने` }) },
  { re: /(\d{1,2})\s*ತಿಂಗಳ\s*ಗರ್ಭಿಣಿ/u, fact: (m) => ({ label: 'Pregnancy stage', value: `${m[1]} ತಿಂಗಳು` }) },
];

// Symptoms are recorded only as words that were said, never as a diagnosis.
const SYMPTOMS: Array<[string, RegExp]> = [
  ['fever', /\bfever\b|बुखार|ಜ್ವರ/iu],
  ['cough', /\bcough\b|खांसी|खाँसी|ಕೆಮ್ಮು/iu],
  ['cold', /\bcold\b|जुकाम|ನೆಗಡಿ/iu],
  ['vomiting', /\bvomit\w*|उल्टी|ವಾಂತಿ/iu],
  ['diarrhoea', /\bdiarr?h(?:o)?ea\b|loose motions?|दस्त|ಅತಿಸಾರ/iu],
  ['bleeding', /\bbleeding\b|खून बह|ರಕ್ತಸ್ರಾವ/iu],
  ['swelling', /\bswelling\b|सूजन|ಊತ/iu],
  ['headache', /\bheadache\b|सिरदर्द|सिर दर्द|ತಲೆನೋವು/iu],
  ['pain', /\bpain\b|दर्द|ನೋವು/iu],
  ['weakness', /\bweak(?:ness)?\b|कमजोरी|ಸುಸ್ತು/iu],
  ['dizziness', /\bdizz(?:y|iness)\b|चक्कर|ತಲೆಸುತ್ತು/iu],
  ['breathlessness', /\bbreathless(?:ness)?|short(?:ness)? of breath|सांस फूल|ಉಸಿರಾಟದ ತೊಂದರೆ/iu],
];
const NEGATION_BEFORE = /\b(?:no|not|never|without|denies|doesn'?t have|does not have|didn'?t have|free of|free from)\b[^.,;]{0,25}$/i;
const NEGATION_AFTER = /^[^.,;]{0,12}(?:नहीं|ಇಲ್ಲ)/u;

function findSymptoms(clause: string): ExtractedFact[] {
  const out: ExtractedFact[] = [];
  for (const [name, re] of SYMPTOMS) {
    const m = re.exec(clause);
    if (!m) continue;
    const before = clause.slice(0, m.index);
    const after = clause.slice(m.index + m[0].length);
    const absent = NEGATION_BEFORE.test(before) || NEGATION_AFTER.test(after);
    out.push({
      label: absent ? 'Reported absent' : 'Symptom mentioned',
      value: name,
      basis: 'reported',
      evidence: clause,
    });
  }
  return out;
}

const IMMUNISATION = /\b(?:vaccin\w*|immuni[sz]\w*|bcg|polio|dpt|pentavalent|measles|tetanus|tt injection)\b|टीका|टीकाकरण|ಲಸಿಕೆ/iu;

// ---------------------------------------------------------------------------
// Follow-ups
// ---------------------------------------------------------------------------

const FOLLOW_UP_CUE =
  /\b(?:follow[\s-]?up|visit (?:her|him|them|again)|come back|check on|check again|revisit|remind|see (?:her|him|them) again|go again|need to|have to|must)\b|फॉलो\s*अप|फ़ॉलो\s*अप|फिर से|दोबारा|याद दिला|जाना है|ಫಾಲೋ\s*ಅಪ್|ಮತ್ತೆ ಭೇಟಿ|ಪುನಃ ಭೇಟಿ|ಭೇಟಿ ನೀಡಬೇಕು/iu;
const APPOINTMENT_CUE =
  /\b((?:ante[\s-]?natal |anc |post[\s-]?natal |pnc )?(?:check[\s-]?up|appointment|vaccination|vaccine|immuni[sz]ation|injection|scan|blood test|test))\b[^.]*\b(?:due|scheduled|fixed|booked)\b/i;

function tidyAction(clause: string, patientName: string | null): string {
  let action = clause
    .replace(/^(?:i\s+)?(?:will\s+|need\s+to\s+|have\s+to\s+|must\s+|should\s+)+/i, '')
    .replace(/^(?:also|and|then)\s+/i, '')
    .trim();
  if (patientName) action = action.replace(/\b(with|on|to|visit|see|check on)\s+(her|him)\b/i, `$1 ${patientName}`);
  action = capitalise(action);
  return action.length > 300 ? `${action.slice(0, 297)}…` : action;
}

function sameAction(a: string, b: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return norm(a) === norm(b);
}

// ---------------------------------------------------------------------------

const VISIT_CUE = /\b(?:visited|visit|went|met|saw|checked)\b|घर गई|घर गया|मिली|मिला|ಭೇಟಿ/iu;
const TODAY_WORD = /\btoday\b|आज|ಇಂದು|ಇವತ್ತು|ಈವತ್ತು/iu;

export function extractVisit(text: string, lang: Language, today: CalendarDate): Extraction {
  const reviewNotes: string[] = [];
  const clauses = splitClauses(text);

  // Patient name
  const names = findNames(normaliseDigits(text), lang);
  const distinct = [...new Map(names.map((h) => [h.name.toLowerCase(), h])).values()];
  let patientName: Extraction['patientName'];
  if (distinct.length === 0) {
    patientName = { value: null, status: 'missing', evidence: null };
    reviewNotes.push('No patient name was found. Enter the patient’s name.');
  } else {
    const first = distinct[0]!;
    const certain = distinct.length === 1 && first.certain;
    patientName = { value: first.name, status: certain ? 'found' : 'suggested', evidence: first.evidence };
    if (distinct.length > 1) {
      reviewNotes.push(`More than one name was mentioned (${distinct.map((d) => d.name).join(', ')}). Check the patient’s name.`);
    } else if (!first.certain) {
      reviewNotes.push('Check the spelling of the patient’s name.');
    }
  }

  // Visit type
  const typeHits = VISIT_TYPE_CUES.filter(([, re]) => re.test(text));
  let visitType: Extraction['visitType'];
  if (typeHits.length === 0) {
    visitType = { value: null, status: 'missing', evidence: null };
    reviewNotes.push('Choose the type of visit.');
  } else {
    const [type, re] = typeHits[0]!;
    visitType = { value: type, status: 'suggested', evidence: re.exec(text)?.[0] ?? null };
  }

  // Facts and follow-ups, clause by clause
  const facts: ExtractedFact[] = [];
  const followUps: ExtractedFollowUp[] = [];
  const followUpClauses = new Set<string>();
  for (const clause of clauses) {
    for (const rule of FACT_RULES) {
      const m = clause.match(rule.re);
      if (m) facts.push({ ...rule.fact(m), basis: 'reported', evidence: clause });
    }
    facts.push(...findSymptoms(clause));
    const imm = clause.match(IMMUNISATION);
    if (imm) facts.push({ label: 'Immunisation mentioned', value: imm[0], basis: 'reported', evidence: clause });

    if (FOLLOW_UP_CUE.test(clause)) {
      const action = tidyAction(clause, patientName.value);
      // A cue with nothing to do ("I need to") is not a task.
      if (action.replace(/[^\p{L}]/gu, '').length >= 4) {
        followUpClauses.add(clause);
        const due = findDates(clause, lang, today, 'future')[0]?.resolution ?? null;
        followUps.push({ action, due, evidence: clause, origin: 'stated' });
        continue;
      }
    }
    const appt = clause.match(APPOINTMENT_CUE);
    if (appt) {
      followUpClauses.add(clause);
      const due = findDates(clause, lang, today, 'future')[0]?.resolution ?? null;
      const who = patientName.value ? ` for ${patientName.value}` : '';
      followUps.push({ action: `Remind about the ${appt[1]!.toLowerCase()}${who}`, due, evidence: clause, origin: 'suggested' });
      facts.push({ label: 'Upcoming appointment', value: clause, basis: 'reported', evidence: clause });
    }
  }

  // Drop repeats of the same fact or follow-up.
  const uniqueFacts = facts.filter(
    (f, i) => facts.findIndex((g) => g.label === f.label && g.value.toLowerCase() === f.value.toLowerCase()) === i,
  );
  const uniqueFollowUps = followUps.filter((f, i) => followUps.findIndex((g) => sameAction(g.action, f.action)) === i);

  for (const f of uniqueFollowUps) {
    if (!f.due) reviewNotes.push(`No date for “${f.action}”. Choose a date or leave it without one.`);
    else if (f.due.kind !== 'exact') reviewNotes.push(`Confirm the date for “${f.action}”: ${f.due.reason}`);
  }

  // Visit date: a date in a clause about the visit itself, never one that
  // belongs to a follow-up.
  let visitDate: Extraction['visitDate'] = { value: today, status: 'assumed_today', candidates: [], evidence: null };
  for (const clause of clauses) {
    if (followUpClauses.has(clause) || !VISIT_CUE.test(clause)) continue;
    const mention = findDates(clause, lang, today, 'past')[0];
    if (!mention) continue;
    if (mention.resolution.kind === 'exact') {
      visitDate = { value: mention.resolution.date, status: 'stated', candidates: [], evidence: clause };
    } else if (mention.resolution.kind === 'ambiguous') {
      visitDate = { value: null, status: 'ambiguous', candidates: mention.resolution.candidates, evidence: clause };
      reviewNotes.push(`Confirm the visit date: ${mention.resolution.reason}`);
    }
    break;
  }
  if (visitDate.status === 'assumed_today') {
    const saidToday = clauses.some((c) => !followUpClauses.has(c) && TODAY_WORD.test(c));
    if (saidToday) visitDate = { value: today, status: 'stated', candidates: [], evidence: null };
    else reviewNotes.push('The visit date was not mentioned, so it is set to today. Change it if needed.');
  }

  return {
    engine: 'rules-v1',
    patientName,
    visitType,
    visitDate,
    facts: uniqueFacts,
    followUps: uniqueFollowUps,
    reviewNotes,
  };
}
