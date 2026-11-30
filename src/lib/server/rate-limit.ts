import 'server-only';
import { withSession } from './db.ts';
import { accountDeviceKey, loginRules, signupRules, WINDOW_SECONDS, type Rule } from '../core/login-guard.ts';

// Database-backed limiter (db/migrations/004). Shared by every app instance;
// each hit is one atomic upsert, so concurrent requests cannot overshoot.
// Returns seconds to wait, or 0 when allowed.
async function hit(rules: Rule[]): Promise<number> {
  const args: unknown[] = [];
  const calls = rules.map((r) => {
    args.push(r.key, r.limit);
    const n = args.length;
    return `rate_limit_hit($${n - 1}, $${n}, ${WINDOW_SECONDS})`;
  });
  return withSession(null, async (db) => {
    const res = await db.query<{ wait: number }>(`select greatest(${calls.join(', ')}) as wait`, args);
    return Number(res.rows[0]?.wait ?? 0);
  });
}

export const loginLimiter = {
  check: (email: string, client: string) => hit(loginRules(email, client)),
  succeeded: async (email: string, client: string) => {
    await withSession(null, (db) => db.query('select rate_limit_reset($1)', [accountDeviceKey(email, client)]));
  },
};

export const signupLimiter = {
  check: (client: string) => hit(signupRules(client)),
};
