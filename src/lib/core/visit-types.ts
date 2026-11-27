// Visit categories. Dependency-free so client components can use it.
export const VISIT_TYPES = ['antenatal', 'postnatal', 'child_health', 'immunisation', 'general', 'other'] as const;
export type VisitType = (typeof VISIT_TYPES)[number];

export const VISIT_TYPE_LABELS: Record<VisitType, string> = {
  antenatal: 'Antenatal (pregnancy)',
  postnatal: 'Postnatal (after delivery)',
  child_health: 'Child health',
  immunisation: 'Immunisation',
  general: 'General household visit',
  other: 'Other',
};

export function isVisitType(value: unknown): value is VisitType {
  return typeof value === 'string' && (VISIT_TYPES as readonly string[]).includes(value);
}
