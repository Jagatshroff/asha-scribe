// Row level security and role checks, run directly against PostgreSQL as the
// app's runtime role (asha_app). This is what an attacker with a bug in the
// app code, or direct API access, would face.
// Needs: npm run db:setup && npm run db:seed (uses the demo admin account).

import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
const run = randomBytes(4).toString('hex');

type Who = { id: string; token: Buffer };

async function q<T extends pg.QueryResultRow = pg.QueryResultRow>(who: Who | null, sql: string, args: unknown[] = []) {
  const c = await pool.connect();
  try {
    await c.query('begin');
    await c.query("select set_config('app.session', $1, true)", [who ? who.token.toString('hex') : '']);
    const r = await c.query<T>(sql, args);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
}

async function login(email: string, password: string): Promise<Who> {
  const token = createHash('sha256').update(randomBytes(32)).digest();
  const r = await q<{ id: string | null }>(null, 'select auth_login($1,$2,$3,12) as id', [email, password, token]);
  assert.ok(r.rows[0]?.id, `login failed for ${email}`);
  return { id: r.rows[0]!.id!, token };
}

async function register(label: string): Promise<Who> {
  const email = `${label}.${run}@it.asha-scribe.test`;
  await q(null, "select auth_register($1, $2, 'integration-pass-1', 'en-IN')", [email, `${label} (synthetic)`]);
  return login(email, 'integration-pass-1');
}

async function insertVisit(who: Who, requestId = randomUUID()) {
  return q<{ id: string }>(
    who,
    `insert into visits (worker_id, client_request_id, patient_name, visit_date, visit_type, transcript_language, input_method)
     values (app_current_user_id(), $1, 'Test patient (synthetic)', (now() at time zone 'Asia/Kolkata')::date, 'general', 'en-IN', 'text')
     on conflict (worker_id, client_request_id) do nothing returning id`,
    [requestId],
  );
}

const denied = async (p: Promise<unknown>, pattern: RegExp) => {
  await assert.rejects(p, (e: Error) => pattern.test(e.message));
};

let admin: Who, sup: Who, workerA: Who, workerB: Who, visitA: string;

before(async () => {
  admin = await login('admin@demo.asha-scribe.test', 'demo-admin-pass');
  workerA = await register('worker-a');
  workerB = await register('worker-b');
  const s = await register('supervisor');
  await q(admin, "select admin_set_user_role($1, 'supervisor')", [s.id]);
  // A role change ends the user's sessions, so sign in again.
  sup = await login(`supervisor.${run}@it.asha-scribe.test`, 'integration-pass-1');
  visitA = (await insertVisit(workerA)).rows[0]!.id;
  await q(workerA, `insert into follow_ups (visit_id, worker_id, action) values ($1, app_current_user_id(), 'Test follow-up')`, [visitA]);
});

after(async () => {
  await pool.end();
});

describe('worker isolation', () => {
  test('a worker sees only their own visits and follow-ups', async () => {
    assert.equal((await q(workerA, 'select id from visits where id = $1', [visitA])).rowCount, 1);
    assert.equal((await q(workerB, 'select id from visits where id = $1', [visitA])).rowCount, 0);
    assert.equal((await q(workerB, 'select id from follow_ups where visit_id = $1', [visitA])).rowCount, 0);
  });

  test("a worker cannot insert a visit under another worker's id", async () => {
    await denied(
      q(workerB, `insert into visits (worker_id, client_request_id, patient_name, visit_date, visit_type, transcript_language, input_method)
                  values ($1, gen_random_uuid(), 'forged', current_date, 'general', 'en-IN', 'text')`, [workerA.id]),
      /row-level security/,
    );
  });

  test("a worker cannot update or delete another worker's rows", async () => {
    assert.equal((await q(workerB, `update visits set notes = 'x' where id = $1`, [visitA])).rowCount, 0);
    assert.equal((await q(workerB, `delete from visits where id = $1`, [visitA])).rowCount, 0);
    assert.equal((await q(workerB, `update follow_ups set status = 'completed', completed_at = now() where visit_id = $1`, [visitA])).rowCount, 0);
  });

  test("a follow-up cannot be attached to another worker's visit", async () => {
    await denied(
      q(workerB, `insert into follow_ups (visit_id, worker_id, action) values ($1, app_current_user_id(), 'x')`, [visitA]),
      /foreign key|violates/,
    );
  });

  test('no session sees nothing', async () => {
    assert.equal((await q(null, 'select id from visits')).rowCount, 0);
    assert.equal((await q(null, 'select id from users')).rowCount, 0);
  });
});

describe('no privilege escalation', () => {
  test('a worker cannot change their own role', async () => {
    await denied(q(workerA, `update users set role = 'admin' where id = app_current_user_id()`), /permission denied/);
  });

  test('a worker cannot call admin functions', async () => {
    await denied(q(workerA, `select admin_set_user_role($1, 'admin')`, [workerA.id]), /forbidden/);
    await denied(q(workerA, `select * from admin_system_stats()`), /forbidden/);
  });

  test('password hashes and sessions are unreadable', async () => {
    await denied(q(workerA, 'select password_hash from users'), /permission denied/);
    await denied(q(workerA, 'select * from sessions'), /permission denied/);
  });

  test('an admin cannot change their own role', async () => {
    await denied(q(admin, `select admin_set_user_role($1, 'asha_worker')`, [admin.id]), /cannot_change_own_role/);
  });

  test('self sign-up always creates an ASHA worker', async () => {
    const r = await q<{ role: string }>(workerA, 'select role from users where id = app_current_user_id()');
    assert.equal(r.rows[0]?.role, 'asha_worker');
  });
});

describe('supervisor scope', () => {
  test('an unassigned worker is invisible, an assigned one is visible read-only', async () => {
    assert.equal((await q(sup, 'select id from visits where id = $1', [visitA])).rowCount, 0);
    await q(admin, 'select admin_assign_supervisor($1, $2)', [sup.id, workerA.id]);
    assert.equal((await q(sup, 'select id from visits where id = $1', [visitA])).rowCount, 1);
    assert.equal((await q(sup, 'select id from users where id = $1', [workerB.id])).rowCount, 0);
    assert.equal((await q(sup, `update visits set notes = 'x' where id = $1`, [visitA])).rowCount, 0);
    await denied(
      q(sup, `insert into visits (worker_id, client_request_id, patient_name, visit_date, visit_type, transcript_language, input_method)
              values ($1, gen_random_uuid(), 'x', current_date, 'general', 'en-IN', 'text')`, [workerA.id]),
      /row-level security/,
    );
  });

  test('a supervisor cannot assign workers to themselves', async () => {
    await denied(q(sup, 'select admin_assign_supervisor($1, $2)', [sup.id, workerB.id]), /forbidden/);
  });
});

describe('admin scope', () => {
  test('an admin sees counts but no visit rows', async () => {
    assert.equal((await q(admin, 'select id from visits')).rowCount, 0);
    const s = await q<{ total_visits: string }>(admin, 'select total_visits from admin_system_stats()');
    assert.ok(Number(s.rows[0]!.total_visits) >= 1);
  });

  test('deactivation ends sessions immediately', async () => {
    const c = await register('to-deactivate');
    assert.equal((await q(c, 'select app_current_user_id() as id')).rows[0]!.id, c.id);
    await q(admin, 'select admin_set_user_active($1, false)', [c.id]);
    assert.equal((await q(c, 'select app_current_user_id() as id')).rows[0]!.id, null);
    const relogin = await q<{ id: string | null }>(null, 'select auth_login($1,$2,$3,12) as id', [
      `to-deactivate.${run}@it.asha-scribe.test`, 'integration-pass-1', createHash('sha256').update('x' + run).digest(),
    ]);
    assert.equal(relogin.rows[0]!.id, null);
  });
});

describe('idempotent save', () => {
  test('the same client request id creates one visit', async () => {
    const requestId = randomUUID();
    const first = await insertVisit(workerA, requestId);
    const second = await insertVisit(workerA, requestId);
    assert.equal(first.rowCount, 1);
    assert.equal(second.rowCount, 0);
    const count = await q<{ n: string }>(workerA, 'select count(*) as n from visits where client_request_id = $1', [requestId]);
    assert.equal(Number(count.rows[0]!.n), 1);
  });

  test('the same follow-up twice on one visit is refused', async () => {
    await denied(
      q(workerA, `insert into follow_ups (visit_id, worker_id, action) values ($1, app_current_user_id(), '  test FOLLOW-UP ')`, [visitA]),
      /duplicate key/,
    );
  });
});

describe('audit trail', () => {
  test('record changes are logged without patient details', async () => {
    const r = await q<{ action: string; detail: unknown }>(admin, `select action, detail from audit_events where entity_id = $1`, [visitA]);
    assert.ok(r.rows.some((x) => x.action === 'visits.insert'));
    assert.ok(!JSON.stringify(r.rows).includes('Test patient'));
  });
});

describe('account deletion', () => {
  test('a worker deletes their own account; identity is erased, sessions end, records stay', async () => {
    const w = await register('deleter');
    await insertVisit(w);
    const total = async () => Number((await q<{ total_visits: string }>(admin, 'select total_visits from admin_system_stats()')).rows[0]!.total_visits);
    const before = await total();
    await denied(q(w, "select account_delete_self('wrong-password')"), /wrong_password/);
    await q(w, "select account_delete_self('integration-pass-1')");
    // The token no longer identifies anyone.
    const me = await q<{ id: string | null }>(w, 'select app_current_user_id() as id');
    assert.equal(me.rows[0]!.id, null);
    const u = await q<{ email: string; full_name: string; is_active: boolean }>(admin, 'select email, full_name, is_active from users where id = $1', [w.id]);
    assert.equal(u.rows[0]!.full_name, 'Deleted user');
    assert.match(u.rows[0]!.email, /^deleted-.*@deleted\.invalid$/);
    assert.equal(u.rows[0]!.is_active, false);
    // The old password no longer signs in.
    const again = await q<{ id: string | null }>(null, "select auth_login($1, 'integration-pass-1', $2, 12) as id", [`deleter.${run}@it.asha-scribe.test`, randomBytes(32)]);
    assert.equal(again.rows[0]!.id, null);
    // Admins never see patient records, so retention is checked by count.
    assert.equal(await total(), before);
  });

  test('an administrator cannot delete their own account', async () => {
    await denied(q(admin, "select account_delete_self('demo-admin-pass')"), /admin_cannot_self_delete/);
  });

  test('a signed-out caller cannot delete anything', async () => {
    await denied(q(null, "select account_delete_self('x')"), /not_signed_in/);
  });
});

describe('shared rate limits (F-02)', () => {
  test('40 concurrent hits against a limit of 5 allow exactly 5', async () => {
    const key = `it:${run}:concurrency`;
    const waits = await Promise.all(
      Array.from({ length: 40 }, () => q<{ w: number }>(null, 'select rate_limit_hit($1, 5, 900) as w', [key]).then((r) => r.rows[0]!.w)),
    );
    assert.equal(waits.filter((w) => w === 0).length, 5);
    assert.ok(waits.filter((w) => w > 0).every((w) => w <= 900));
  });

  test('reset clears one key only', async () => {
    const a = `it:${run}:a`, b = `it:${run}:b`;
    for (let i = 0; i < 3; i++) await q(null, 'select rate_limit_hit($1, 2, 900)', [a]);
    await q(null, 'select rate_limit_hit($1, 1, 900)', [b]);
    await q(null, 'select rate_limit_reset($1)', [a]);
    assert.equal((await q<{ w: number }>(null, 'select rate_limit_hit($1, 2, 900) as w', [a])).rows[0]!.w, 0);
    assert.ok((await q<{ w: number }>(null, 'select rate_limit_hit($1, 1, 900) as w', [b])).rows[0]!.w > 0);
  });

  test('the app role cannot read or edit the counters directly', async () => {
    await denied(q(null, 'select * from rate_limits'), /permission denied/);
    await denied(q(null, 'delete from rate_limits'), /permission denied/);
  });
});
