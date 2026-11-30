import 'server-only';
import { Pool, type PoolClient } from 'pg';

// One pool per server process; survives dev-server hot reloads.
const globalForPool = globalThis as unknown as { __ashaPool?: Pool };

// Hosts like Render pass the database host and a generated password as
// separate settings, so the password never has to be pasted into a URL.
function urlFromParts(): string | undefined {
  const { DB_HOST, DB_APP_PASSWORD } = process.env;
  if (!DB_HOST || !DB_APP_PASSWORD) return undefined;
  const port = process.env.DB_PORT ?? '5432';
  const name = process.env.DB_NAME ?? 'asha_scribe';
  return `postgres://asha_app:${encodeURIComponent(DB_APP_PASSWORD)}@${DB_HOST}:${port}/${name}`;
}

function pool(): Pool {
  if (!globalForPool.__ashaPool) {
    const connectionString = process.env.DATABASE_URL ?? urlFromParts();
    if (!connectionString) {
      throw new Error('DATABASE_URL (or DB_HOST and DB_APP_PASSWORD) is not set. Run scripts/db-setup.sh first.');
    }
    globalForPool.__ashaPool = new Pool({ connectionString, max: 10 });
  }
  return globalForPool.__ashaPool;
}

// Runs fn in one transaction with the caller's session token set for the
// database. Row level security reads app.session to decide which rows the
// caller may see or change. set_config(..., true) scopes the value to this
// transaction, so it can never leak to the next request on the same
// pooled connection.
export async function withSession<T>(
  sessionTokenHashHex: string | null,
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query('begin');
    await client.query("select set_config('app.session', $1, true)", [sessionTokenHashHex ?? '']);
    const result = await fn(client);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// Errors raised on purpose by our SQL functions, mapped to stable codes.
// Anything else is reported to the caller as a generic failure, so database
// internals never reach the browser.
const KNOWN = new Set([
  'email_taken',
  'password_invalid',
  'forbidden',
  'cannot_change_own_role',
  'cannot_change_own_status',
  'role_invalid',
  'user_not_found',
  'not_a_supervisor',
  'not_a_worker',
]);

export type DbErrorCode = 'email_taken' | 'forbidden' | 'not_found' | 'rls_denied' | 'conflict' | 'invalid' | 'unknown';

export function classifyDbError(error: unknown): { code: DbErrorCode; detail?: string } {
  const e = error as { code?: string; message?: string };
  if (e?.message && KNOWN.has(e.message)) {
    if (e.message === 'email_taken') return { code: 'email_taken' };
    if (e.message === 'user_not_found') return { code: 'not_found' };
    if (e.message === 'forbidden') return { code: 'forbidden' };
    return { code: 'invalid', detail: e.message };
  }
  if (e?.code === '42501') {
    // insufficient_privilege, which includes row level security refusals.
    return { code: e.message?.includes('row-level security') ? 'rls_denied' : 'forbidden' };
  }
  if (e?.code === '23505') return { code: 'conflict' };
  if (e?.code === '23514' || e?.code === '22P02' || e?.code === '22007' || e?.code === '22008') {
    return { code: 'invalid' };
  }
  return { code: 'unknown' };
}
