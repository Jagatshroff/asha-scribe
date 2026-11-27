// Role and permission rules shared by the server code and its tests.
// The database enforces the same rules with row level security; these
// checks exist so the interface and the API refuse early and clearly.

export const ROLES = ['asha_worker', 'supervisor', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  asha_worker: 'ASHA worker',
  supervisor: 'Supervisor',
  admin: 'Administrator',
};

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

export type Permission =
  | 'visit.create'
  | 'visit.edit_own'
  | 'visit.view_own'
  | 'visit.view_assigned'
  | 'followup.manage_own'
  | 'supervision.view'
  | 'admin.manage_users';

const GRANTS: Record<Role, readonly Permission[]> = {
  asha_worker: ['visit.create', 'visit.edit_own', 'visit.view_own', 'followup.manage_own'],
  supervisor: ['visit.view_assigned', 'supervision.view'],
  admin: ['admin.manage_users'],
};

export function can(role: Role, permission: Permission): boolean {
  return GRANTS[role].includes(permission);
}

// The landing page for each role after login.
export function homePathFor(role: Role): string {
  if (role === 'supervisor') return '/supervisor';
  if (role === 'admin') return '/admin';
  return '/dashboard';
}
