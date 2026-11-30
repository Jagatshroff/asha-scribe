// Sign-in and sign-up attempt limits. Shared by the web form and the JSON API.
//
// - The device key comes from X-Forwarded-For only when TRUST_PROXY=true,
//   and then only from the rightmost entry, which our own proxy appends;
//   anything to its left was written by the client. Without a trusted
//   proxy, every client shares one key with a higher cap, so password
//   spraying across many accounts stays bounded.
// - The tight limit is per account AND device, so a stranger cannot lock a
//   worker out of their own phone. A looser account-wide cap still slows
//   guessing spread over many devices.
// - Production counts in PostgreSQL (src/lib/server/rate-limit.ts), shared by
//   every app instance. LoginGuard below applies the same rules in memory,
//   for unit tests only.
import { RateLimiter, type Clock } from './rate-limit.ts';

export const WINDOW_SECONDS = 15 * 60;

export type HeaderGet = (name: string) => string | null;

export function clientKeyFrom(get: HeaderGet, trustProxy: boolean): string {
  if (!trustProxy) return 'direct';
  const xff = get('x-forwarded-for');
  const hops = xff ? xff.split(',').map((s) => s.trim()).filter(Boolean) : [];
  return hops.at(-1) ?? get('x-real-ip')?.trim() ?? 'unknown';
}

export const trustProxy = () => process.env.TRUST_PROXY === 'true';

export type Rule = { key: string; limit: number };

export function loginRules(email: string, client: string): Rule[] {
  const e = email.trim().toLowerCase();
  return [
    { key: `login:ad:${e}|${client}`, limit: 5 },
    { key: `login:a:${e}`, limit: 30 },
    { key: `login:d:${client}`, limit: client === 'direct' ? 300 : 20 },
  ];
}

export const accountDeviceKey = (email: string, client: string) => loginRules(email, client)[0]!.key;

export function signupRules(client: string): Rule[] {
  return [{ key: `signup:d:${client}`, limit: client === 'direct' ? 100 : 20 }];
}

// In-memory implementation of the same rules, for unit tests.
export class LoginGuard {
  private readonly limiters = new Map<number, RateLimiter>();
  private readonly now: Clock;

  constructor(now: Clock = Date.now) {
    this.now = now;
  }

  private limiter(limit: number): RateLimiter {
    let l = this.limiters.get(limit);
    if (!l) {
      l = new RateLimiter(limit, WINDOW_SECONDS * 1000, this.now);
      this.limiters.set(limit, l);
    }
    return l;
  }

  // Records one attempt. Returns seconds to wait, or 0 when allowed.
  check(email: string, client: string): number {
    let wait = 0;
    for (const r of loginRules(email, client)) {
      const l = this.limiter(r.limit);
      if (!l.attempt(r.key)) wait = Math.max(wait, l.retryAfterSeconds(r.key) || 1);
    }
    return wait;
  }

  // After a correct password, forget that account's failures on this device.
  succeeded(email: string, client: string): void {
    this.limiter(5).reset(accountDeviceKey(email, client));
  }
}
