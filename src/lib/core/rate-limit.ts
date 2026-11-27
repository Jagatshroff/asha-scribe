// Fixed-window attempt counter. The clock is injected so tests are exact.
// This is process-local: it slows down password guessing against one server
// instance. A multi-instance deployment needs a shared store instead.

export type Clock = () => number;

export class RateLimiter {
  private readonly hits = new Map<string, { count: number; windowStart: number }>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: Clock;

  constructor(limit: number, windowMs: number, now: Clock = Date.now) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
  }

  // Records one attempt. Returns false when the key is over its limit.
  attempt(key: string): boolean {
    const t = this.now();
    const entry = this.hits.get(key);
    if (!entry || t - entry.windowStart >= this.windowMs) {
      this.hits.set(key, { count: 1, windowStart: t });
      this.prune(t);
      return true;
    }
    entry.count += 1;
    return entry.count <= this.limit;
  }

  reset(key: string): void {
    this.hits.delete(key);
  }

  // Seconds until the key can try again; 0 when it is not blocked.
  retryAfterSeconds(key: string): number {
    const entry = this.hits.get(key);
    if (!entry || entry.count <= this.limit) return 0;
    const remaining = entry.windowStart + this.windowMs - this.now();
    return Math.max(0, Math.ceil(remaining / 1000));
  }

  private prune(t: number): void {
    if (this.hits.size < 10_000) return;
    for (const [key, entry] of this.hits) {
      if (t - entry.windowStart >= this.windowMs) this.hits.delete(key);
    }
  }
}
