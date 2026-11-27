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

// ---------------------------------------------------------------------------
// Dashboards. Counts come from the rows the caller may see, so a worker's
// numbers cover only their own records and a supervisor's only their
// assigned workers.
// ---------------------------------------------------------------------------

function toSummary(row: Record<string, unknown>): VisitSummary {
  return {
    id: row.id as string,
    patientName: row.patient_name as string,
    visitDate: row.visit_date as string,
    visitType: row.visit_type as VisitType,
    pendingFollowUps: Number(row.pending ?? 0),
    totalFollowUps: Number(row.total ?? 0),
    createdAt: (row.created_at as Date).toISOString(),
  };
}

const SUMMARY_SELECT = `
  select v.id, v.patient_name, v.visit_date::text, v.visit_type, v.created_at,
         count(fu.id) filter (where fu.status = 'pending') as pending, count(fu.id) as total
    from visits v left join follow_ups fu on fu.visit_id = v.id`;

export type WorkerDashboard = {
  totalVisits: number;
  visitsToday: number;
  pending: number;
  overdue: number;
  completedToday: number;
  upcoming: FollowUp[];
  overdueItems: FollowUp[];
  recentVisits: VisitSummary[];
};

export async function workerDashboard(): Promise<WorkerDashboard> {
  return asUser(async (db) => {
    const counts = await db.query(`
      select
        (select count(*) from visits) as total_visits,
        (select count(*) from visits where visit_date = ${TODAY_SQL}) as visits_today,
        (select count(*) from follow_ups where status = 'pending') as pending,
        (select count(*) from follow_ups where status = 'pending' and due_date < ${TODAY_SQL}) as overdue,
        (select count(*) from follow_ups
          where status = 'completed' and (completed_at at time zone 'Asia/Kolkata')::date = ${TODAY_SQL}) as completed_today`);
    const upcoming = await db.query(
      `select ${FOLLOW_UP_COLUMNS} from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.status = 'pending' and fu.due_date between ${TODAY_SQL} and ${TODAY_SQL} + 7
        order by fu.due_date, fu.created_at limit 8`,
    );
    const overdue = await db.query(
      `select ${FOLLOW_UP_COLUMNS} from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.status = 'pending' and fu.due_date < ${TODAY_SQL}
        order by fu.due_date limit 5`,
    );
    const recent = await db.query(`${SUMMARY_SELECT} group by v.id order by v.created_at desc limit 5`);
    const c = counts.rows[0];
    return {
      totalVisits: Number(c.total_visits),
      visitsToday: Number(c.visits_today),
      pending: Number(c.pending),
      overdue: Number(c.overdue),
      completedToday: Number(c.completed_today),
      upcoming: upcoming.rows.map(toFollowUp),
      overdueItems: overdue.rows.map(toFollowUp),
      recentVisits: recent.rows.map(toSummary),
    };
  });
}

export type DailySummary = {
  date: CalendarDate;
  visits: VisitSummary[];
  completed: FollowUp[];
  pendingNow: number;
  upcoming: FollowUp[];
  overdue: FollowUp[];
};

export async function dailySummary(date: CalendarDate): Promise<DailySummary> {
  return asUser(async (db) => {
    const visits = await db.query(`${SUMMARY_SELECT} where v.visit_date = $1 group by v.id order by v.created_at`, [date]);
    const completed = await db.query(
      `select ${FOLLOW_UP_COLUMNS} from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.status = 'completed' and (fu.completed_at at time zone 'Asia/Kolkata')::date = $1
        order by fu.completed_at`,
      [date],
    );
    const pending = await db.query(`select count(*) as n from follow_ups where status = 'pending'`);
    const upcoming = await db.query(
      `select ${FOLLOW_UP_COLUMNS} from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.status = 'pending' and fu.due_date > $1::date and fu.due_date <= $1::date + 7
        order by fu.due_date limit 10`,
      [date],
    );
    const overdue = await db.query(
      `select ${FOLLOW_UP_COLUMNS} from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.status = 'pending' and fu.due_date < ${TODAY_SQL}
        order by fu.due_date limit 10`,
    );
    return {
      date,
      visits: visits.rows.map(toSummary),
      completed: completed.rows.map(toFollowUp),
      pendingNow: Number(pending.rows[0].n),
      upcoming: upcoming.rows.map(toFollowUp),
      overdue: overdue.rows.map(toFollowUp),
    };
  });
}

// ---- supervisor ---------------------------------------------------------------

export type WorkerStats = {
  id: string;
  fullName: string;
  email: string;
  totalVisits: number;
  visitsLast7: number;
  pending: number;
  overdue: number;
  lastVisit: CalendarDate | null;
};

export async function supervisorOverview(): Promise<{ workers: WorkerStats[]; overdue: (FollowUp & { workerName: string })[] }> {
  return asUser(async (db) => {
    // Row level security returns only the workers assigned to this supervisor.
    const workers = await db.query(`
      select u.id, u.full_name, u.email,
             (select count(*) from visits v where v.worker_id = u.id) as total_visits,
             (select count(*) from visits v where v.worker_id = u.id and v.visit_date > ${TODAY_SQL} - 7) as visits_last7,
             (select count(*) from follow_ups f where f.worker_id = u.id and f.status = 'pending') as pending,
             (select count(*) from follow_ups f where f.worker_id = u.id and f.status = 'pending'
                and f.due_date < ${TODAY_SQL}) as overdue,
             (select max(v.visit_date)::text from visits v where v.worker_id = u.id) as last_visit
        from users u
       where u.role = 'asha_worker'
       order by u.full_name`);
    const overdue = await db.query(
      `select ${FOLLOW_UP_COLUMNS}, u.full_name as worker_name
         from follow_ups fu join visits v on v.id = fu.visit_id join users u on u.id = fu.worker_id
        where fu.status = 'pending' and fu.due_date < ${TODAY_SQL}
        order by fu.due_date limit 20`,
    );
    return {
      workers: workers.rows.map((r) => ({
        id: r.id,
        fullName: r.full_name,
        email: r.email,
        totalVisits: Number(r.total_visits),
        visitsLast7: Number(r.visits_last7),
        pending: Number(r.pending),
        overdue: Number(r.overdue),
        lastVisit: r.last_visit ?? null,
      })),
      overdue: overdue.rows.map((r) => ({ ...toFollowUp(r), workerName: r.worker_name })),
    };
  });
}

export async function supervisorWorker(workerId: string): Promise<{
  worker: { id: string; fullName: string; email: string };
  visits: VisitSummary[];
  pending: FollowUp[];
} | null> {
  if (!/^[0-9a-f-]{36}$/i.test(workerId)) return null;
  return asUser(async (db) => {
    const u = await db.query(`select id, full_name, email from users where id = $1 and role = 'asha_worker'`, [workerId]);
    const w = u.rows[0];
    if (!w) return null;
    const visits = await db.query(
      `${SUMMARY_SELECT} where v.worker_id = $1 group by v.id order by v.visit_date desc, v.created_at desc limit 50`,
      [workerId],
    );
    const pending = await db.query(
      `select ${FOLLOW_UP_COLUMNS} from follow_ups fu join visits v on v.id = fu.visit_id
        where fu.worker_id = $1 and fu.status = 'pending'
        order by fu.due_date nulls last limit 50`,
      [workerId],
    );
    return {
      worker: { id: w.id, fullName: w.full_name, email: w.email },
      visits: visits.rows.map(toSummary),
      pending: pending.rows.map(toFollowUp),
    };
  });
}

// ---- admin ----------------------------------------------------------------------

export type AdminUser = {
  id: string;
  email: string;
  fullName: string;
  role: 'asha_worker' | 'supervisor' | 'admin';
  isActive: boolean;
  createdAt: string;
};

export type AdminOverview = {
  stats: {
    workers: number;
    supervisors: number;
    admins: number;
    inactiveUsers: number;
    totalVisits: number;
    pendingFollowUps: number;
    completedFollowUps: number;
  };
  users: AdminUser[];
  assignments: Array<{ supervisorId: string; workerId: string }>;
  audit: Array<{ id: string; action: string; entityType: string; actorName: string | null; createdAt: string }>;
};

// Admins manage accounts and see counts. Visit contents are not available to
// them: the database has no policy that lets an admin read a visit row.
export async function adminOverview(): Promise<AdminOverview> {
  return asUser(async (db) => {
    const s = await db.query('select * from admin_system_stats()');
    const users = await db.query(
      `select id, email, full_name, role, is_active, created_at from users order by role, full_name`,
    );
    const assignments = await db.query(`select supervisor_id, worker_id from supervisor_assignments`);
    const audit = await db.query(
      `select a.id::text, a.action, a.entity_type, a.created_at, u.full_name as actor_name
         from audit_events a left join users u on u.id = a.actor_id
        order by a.created_at desc limit 25`,
    );
    const st = s.rows[0];
    return {
      stats: {
        workers: Number(st.workers),
        supervisors: Number(st.supervisors),
        admins: Number(st.admins),
        inactiveUsers: Number(st.inactive_users),
        totalVisits: Number(st.total_visits),
        pendingFollowUps: Number(st.pending_follow_ups),
        completedFollowUps: Number(st.completed_follow_ups),
      },
      users: users.rows.map((r) => ({
        id: r.id,
        email: r.email,
        fullName: r.full_name,
        role: r.role,
        isActive: r.is_active,
        createdAt: r.created_at.toISOString(),
      })),
      assignments: assignments.rows.map((r) => ({ supervisorId: r.supervisor_id, workerId: r.worker_id })),
      audit: audit.rows.map((r) => ({
        id: r.id,
        action: r.action,
        entityType: r.entity_type,
        actorName: r.actor_name ?? null,
        createdAt: r.created_at.toISOString(),
      })),
    };
  });
}
