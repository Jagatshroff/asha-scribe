// Limits sign-in attempts. Shared by the web form and the JSON API.
//
// - The device key comes from X-Forwarded-For only when TRUST_PROXY=true,
//   and then only from the rightmost entry, which our own proxy appends;
//   anything to its left was written by the client. Without a trusted
//   proxy, every client shares one key with a higher cap, so password
//   spraying across many accounts stays bounded.
// - The tight limit is per account AND device, so a stranger cannot lock a
//   worker out of their own phone. A looser account-wide cap still slows
//   guessing spread over many devices.
import { RateLimiter, type Clock } from './rate-limit.ts';

const WINDOW = 15 * 60_000;

export type HeaderGet = (name: string) => string | null;

export function clientKeyFrom(get: HeaderGet, trustProxy: boolean): string {
  if (!trustProxy) return 'direct';
  const xff = get('x-forwarded-for');
  const hops = xff ? xff.split(',').map((s) => s.trim()).filter(Boolean) : [];
  return hops.at(-1) ?? get('x-real-ip')?.trim() ?? 'unknown';
}

export const trustProxy = () => process.env.TRUST_PROXY === 'true';

export class LoginGuard {
  private readonly accountDevice: RateLimiter;
  private readonly account: RateLimiter;
  private readonly device: RateLimiter;
  private readonly shared: RateLimiter;

  constructor(now: Clock = Date.now) {
    this.accountDevice = new RateLimiter(5, WINDOW, now);
    this.account = new RateLimiter(30, WINDOW, now);
    this.device = new RateLimiter(20, WINDOW, now);
    this.shared = new RateLimiter(300, WINDOW, now);
  }

  private keys(email: string, client: string) {
    const e = email.trim().toLowerCase();
    return { ad: `${e}|${client}`, a: e, d: client };
  }

  // Records one attempt. Returns seconds to wait, or 0 when allowed.
  check(email: string, client: string): number {
    const { ad, a, d } = this.keys(email, client);
    const deviceLimiter = client === 'direct' ? this.shared : this.device;
    const results = [
      [this.accountDevice.attempt(ad), this.accountDevice, ad],
      [this.account.attempt(a), this.account, a],
      [deviceLimiter.attempt(d), deviceLimiter, d],
    ] as const;
    let wait = 0;
    for (const [ok, lim, k] of results) if (!ok) wait = Math.max(wait, lim.retryAfterSeconds(k) || 1);
    return wait;
  }

  // After a correct password, forget that account's failures on this device.
  succeeded(email: string, client: string): void {
    this.accountDevice.reset(this.keys(email, client).ad);
  }
}

// One guard per server process, shared by the web form and the API so an
// attacker cannot double their attempts by switching between them.
export const loginGuard = new LoginGuard();
