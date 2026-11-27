// Shapes returned by the ASHA Scribe API (/api/v1).

export type Language = 'en-IN' | 'hi-IN' | 'kn-IN';
export type VisitType = 'antenatal' | 'postnatal' | 'child_health' | 'immunisation' | 'general' | 'other';
export type User = { id: string; email: string; fullName: string; role: 'asha_worker' | 'supervisor' | 'admin'; language: Language };

export type FollowUp = {
  id: string;
  visitId: string;
  patientName: string;
  action: string;
  dueDate: string | null;
  status: 'pending' | 'completed';
  overdue: boolean;
  dueText: string;
  dueTone: 'overdue' | 'pending' | 'done' | 'neutral';
};

export type VisitSummary = {
  id: string;
  patientName: string;
  visitDate: string;
  visitType: VisitType;
  pendingFollowUps: number;
  totalFollowUps: number;
};

export type Fact = { label: string; value: string; basis: 'reported' | 'confirmed' };

export type VisitDetail = VisitSummary & {
  notes: string;
  facts: Fact[];
  originalTranscript: string;
  inputMethod: 'voice' | 'text';
  followUps: FollowUp[];
};

export type Dashboard = {
  today: string;
  totalVisits: number;
  visitsToday: number;
  pending: number;
  overdue: number;
  completedToday: number;
  upcoming: FollowUp[];
  overdueItems: FollowUp[];
  recentVisits: VisitSummary[];
};

export type DateResolution =
  | { kind: 'exact'; date: string }
  | { kind: 'ambiguous'; candidates: string[]; reason: string }
  | { kind: 'vague'; reason: string };

export type FieldStatus = 'found' | 'suggested' | 'missing';

export type Extraction = {
  patientName: { value: string | null; status: FieldStatus };
  visitType: { value: VisitType | null; status: FieldStatus };
  visitDate: { value: string | null; status: 'stated' | 'assumed_today' | 'ambiguous'; candidates: string[] };
  facts: Array<{ label: string; value: string; basis: 'reported'; evidence: string }>;
  followUps: Array<{ action: string; due: DateResolution | null; evidence: string; origin: 'stated' | 'suggested' }>;
  reviewNotes: string[];
};

export const VISIT_TYPE_LABELS: Record<VisitType, string> = {
  antenatal: 'Antenatal (pregnancy)',
  postnatal: 'Postnatal (after delivery)',
  child_health: 'Child health',
  immunisation: 'Immunisation',
  general: 'General household visit',
  other: 'Other',
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  'en-IN': 'English',
  'hi-IN': 'हिन्दी',
  'kn-IN': 'ಕನ್ನಡ',
};
