'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asUser, userForAction } from '@/lib/server/dal.ts';
import { classifyDbError } from '@/lib/server/db.ts';
import { ROLES } from '@/lib/core/roles.ts';

export type AdminResult = { ok: true } | { ok: false; message: string };

const id = z.uuid();

const MESSAGES: Record<string, string> = {
  cannot_change_own_role: 'You cannot change your own access level. Ask another administrator.',
  cannot_change_own_status: 'You cannot deactivate your own account.',
  not_a_supervisor: 'That account is not a supervisor.',
  not_a_worker: 'That account is not an ASHA worker.',
  role_invalid: 'Choose a valid access level.',
};

// The database functions check again that the caller is an administrator,
// refuse changes to the caller's own account and write an audit entry.
async function run(sql: string, args: unknown[]): Promise<AdminResult> {
  const user = await userForAction('admin');
  if (!user) return { ok: false, message: 'Only administrators can do this. Sign in again.' };
  try {
    await asUser((db) => db.query(sql, args));
  } catch (error) {
    const { code, detail } = classifyDbError(error);
    if (detail && MESSAGES[detail]) return { ok: false, message: MESSAGES[detail] };
    if (code === 'not_found') return { ok: false, message: 'That account no longer exists.' };
    if (code === 'forbidden') return { ok: false, message: 'Only administrators can do this.' };
    return { ok: false, message: 'The change could not be saved. Try again.' };
  }
  revalidatePath('/admin');
  return { ok: true };
}

export async function setUserRole(userId: string, role: string): Promise<AdminResult> {
  if (!id.safeParse(userId).success || !z.enum(ROLES).safeParse(role).success) {
    return { ok: false, message: 'Choose a valid account and access level.' };
  }
  return run('select admin_set_user_role($1, $2)', [userId, role]);
}

export async function setUserActive(userId: string, active: boolean): Promise<AdminResult> {
  if (!id.safeParse(userId).success || typeof active !== 'boolean') return { ok: false, message: 'Choose a valid account.' };
  return run('select admin_set_user_active($1, $2)', [userId, active]);
}

export async function assignSupervisor(supervisorId: string, workerId: string): Promise<AdminResult> {
  if (!id.safeParse(supervisorId).success || !id.safeParse(workerId).success) {
    return { ok: false, message: 'Choose a supervisor and a worker.' };
  }
  return run('select admin_assign_supervisor($1, $2)', [supervisorId, workerId]);
}

export async function unassignSupervisor(supervisorId: string, workerId: string): Promise<AdminResult> {
  if (!id.safeParse(supervisorId).success || !id.safeParse(workerId).success) {
    return { ok: false, message: 'Choose a supervisor and a worker.' };
  }
  return run('select admin_unassign_supervisor($1, $2)', [supervisorId, workerId]);
}
