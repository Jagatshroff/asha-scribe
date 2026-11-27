import 'server-only';
import { asUser } from './dal.ts';
import type { CalendarDate } from '../core/dates.ts';
import type { Language } from '../core/languages.ts';
import type { FactBasis } from '../core/visit-schema.ts';
import type { VisitType } from '../core/visit-types.ts';

// Every query runs as the signed-in user, so row level security limits the
// rows to what that user may see, whatever the query says.

export type Fact = { label: string; value: string; basis: FactBasis };

export type VisitSummary = {
  id: string;
  patientName: string;
  visitDate: CalendarDate;
  visitType: VisitType;
  pendingFollowUps: number;
  totalFollowUps: number;
  createdAt: string;
};

export type FollowUp = {
  id: string;
  visitId: string;
  patientName: string;
  action: string;
  dueDate: CalendarDate | null;
  status: 'pending' | 'completed';
  overdue: boolean;
  completedAt: string | null;
};

export type VisitDetail = VisitSummary & {
  workerId: string;
  workerName: string;
  notes: string;
  facts: Fact[];
  originalTranscript: string;
  language: Language;
  inputMethod: 'voice' | 'text';
  updatedAt: string;
  followUps: FollowUp[];
};

const TODAY_SQL = `(now() at time zone 'Asia/Kolkata')::date`;

// LIKE wildcards in user input are matched literally.
function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export type VisitFilters = {
  q?: string;
  from?: CalendarDate;
  to?: CalendarDate;
  type?: VisitType;
  status?: 'open' | 'closed';
};

export async function listVisits(f: VisitFilters, limit = 100): Promise<VisitSummary[]> {
  const where: string[] = [];
  const args: unknown[] = [];
  const arg = (v: unknown) => {
    args.push(v);
    return `$${args.length}`;
  };
  if (f.q) {
    const p = arg(likePattern(f.q));
    where.push(`(v.patient_name ilike ${p} or v.notes ilike ${p} or v.original_transcript ilike ${p})`);
  }
  if (f.from) where.push(`v.visit_date >= ${arg(f.from)}`);
  if (f.to) where.push(`v.visit_date <= ${arg(f.to)}`);
  if (f.type) where.push(`v.visit_type = ${arg(f.type)}`);
  if (f.status === 'open') where.push(`exists (select 1 from follow_ups x where x.visit_id = v.id and x.status = 'pending')`);
  if (f.status === 'closed') where.push(`not exists (select 1 from follow_ups x where x.visit_id = v.id and x.status = 'pending')`);
  const sql = `
    select v.id, v.patient_name, v.visit_date::text, v.visit_type, v.created_at,
           count(fu.id) filter (where fu.status = 'pending') as pending,
           count(fu.id) as total
      from visits v
      left join follow_ups fu on fu.visit_id = v.id
     ${where.length ? `where ${where.join(' and ')}` : ''}
     group by v.id
     order by v.visit_date desc, v.created_at desc
     limit ${arg(Math.min(Math.max(limit, 1), 500))}`;
  return asUser(async (db) => {
    const r = await db.query(sql, args);
    return r.rows.map((row) => ({
      id: row.id,
      patientName: row.patient_name,
      visitDate: row.visit_date,
      visitType: row.visit_type,
      pendingFollowUps: Number(row.pending),
      totalFollowUps: Number(row.total),
      createdAt: row.created_at.toISOString(),
    }));
  });
}

function toFollowUp(row: Record<string, unknown>): FollowUp {
  return {
    id: row.id as string,
    visitId: row.visit_id as string,
    patientName: row.patient_name as string,
    action: row.action as string,
    dueDate: (row.due_date as string | null) ?? null,
    status: row.status as FollowUp['status'],
    overdue: Boolean(row.overdue),
    completedAt: row.completed_at ? (row.completed_at as Date).toISOString() : null,
  };
}

const FOLLOW_UP_COLUMNS = `
  fu.id, fu.visit_id, v.patient_name, fu.action, fu.due_date::text, fu.status, fu.completed_at,
  (fu.status = 'pending' and fu.due_date is not null and fu.due_date < ${TODAY_SQL}) as overdue`;

export async function getVisit(id: string): Promise<VisitDetail | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return asUser(async (db) => {
    const r = await db.query(
      `select v.*, v.visit_date::text as visit_date_text, u.full_name as worker_name
         from visits v
         join users u on u.id = v.worker_id
        where v.id = $1`,
      [id],
    );
    const v = r.rows[0];
    if (!v) return null;
    const fu = await db.query(
      `select ${FOLLOW_UP_COLUMNS}
         from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.visit_id = $1
        order by fu.status desc, fu.due_date nulls last, fu.created_at`,
      [id],
    );
    const followUps = fu.rows.map(toFollowUp);
    return {
      id: v.id,
      workerId: v.worker_id,
      workerName: v.worker_name,
      patientName: v.patient_name,
      visitDate: v.visit_date_text,
      visitType: v.visit_type,
      notes: v.notes,
      facts: Array.isArray(v.reported_facts) ? (v.reported_facts as Fact[]) : [],
      originalTranscript: v.original_transcript,
      language: v.transcript_language,
      inputMethod: v.input_method,
      createdAt: v.created_at.toISOString(),
      updatedAt: v.updated_at.toISOString(),
      pendingFollowUps: followUps.filter((x) => x.status === 'pending').length,
      totalFollowUps: followUps.length,
      followUps,
    };
  });
}

export type FollowUpFilter = 'pending' | 'overdue' | 'completed' | 'all';

export async function listFollowUps(filter: FollowUpFilter, limit = 200): Promise<FollowUp[]> {
  const conditions: Record<FollowUpFilter, string> = {
    pending: `fu.status = 'pending'`,
    overdue: `fu.status = 'pending' and fu.due_date < ${TODAY_SQL}`,
    completed: `fu.status = 'completed'`,
    all: 'true',
  };
  return asUser(async (db) => {
    const r = await db.query(
      `select ${FOLLOW_UP_COLUMNS}
         from follow_ups fu join visits v on v.id = fu.visit_id
        where ${conditions[filter]}
        order by (fu.status = 'completed'), fu.due_date nulls last, fu.created_at desc
        limit $1`,
      [Math.min(Math.max(limit, 1), 500)],
    );
    return r.rows.map(toFollowUp);
  });
}
