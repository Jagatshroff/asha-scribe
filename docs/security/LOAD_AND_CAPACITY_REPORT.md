# Load and capacity report

## Environment

| Item | Value |
|---|---|
| Machine | One container, 4 vCPU, 16 GB RAM, shared by app, PostgreSQL 16 **and** the load generator |
| App | One `next start` instance (production build), DB pool max 10 |
| Network | Loopback (no real network latency) |
| AI / speech | None in the request path (extraction is in-process) |
| Dataset | 101 users, 10,000 visits, 15,040 follow-ups (7,942 done, 496 pending, 6,602 overdue), all synthetic, in a separate `asha_load` database |

This is **not** staging. Results are a local baseline only.

## Workload

Each virtual user is a distinct synthetic worker, signed in once. Each loop:
1. Dashboard.
2. Overdue follow-ups.
3. Visit search.
4. Extract a description.
5. Save a confirmed visit with a follow-up.
6. Mark one follow-up done.

Think time is 1–3 s between steps; starts are staggered over 3 s. Stages run 40 s each, with an automatic stop if errors exceed 1% or p95 exceeds 2 s. Script: `evidence/load.mjs`; raw results: `evidence/load-results.json`.

## Results

| Virtual users | Requests | Req/s | Errors | p50 | p95 | p99 |
|---|---|---|---|---|---|---|
| 10 | 213 | 4.3 | 0% | 13 ms | 29 ms | 45 ms |
| 25 | 554 | 10.8 | 0% | 12 ms | 25 ms | 32 ms |
| 50 | 1,077 | 20.8 | 0% | 11 ms | 28 ms | 36 ms |
| 100 | 2,145 | 40.8 | 0% | 10 ms | 30 ms | 42 ms |

At 100 users, slowest endpoint p95: dashboard 39 ms, save visit 24 ms.

Resources at peak: Postgres connections **10 of 10** (pool saturated), load average 0.81, Postgres CPU up to 94% of one core. Per-process CPU sampling with `ps` is coarse; treat it as indicative only.

## Capacity conclusions

1. **Tested:** 100 concurrent active workers (about 41 req/s) with zero errors and p95 under 40 ms, on one instance, locally.
2. **Estimated:** not given. No stage failed, so the breaking point is unknown. Stages beyond 100 need your approval and a staging environment (per the brief).
3. **Untested:** anything above 100 concurrent users, real network latency, multiple instances, mobile networks.

**First observed bottleneck:** the database connection pool reached its maximum of 10 at 100 users. Latency did not degrade yet, but it is the first resource to saturate. Next candidates: dashboard query cost and the RLS index issue (P-01) as data grows.

**Scaling options:** larger pool, or PgBouncer in transaction mode (compatible: identity is transaction-local), more app instances (now safe for rate limits after F-02), the P-01 query fix, and `pg_trgm` for search.

For scale: 100 concurrent active workers in this loop corresponds to a much larger number of registered workers. That ratio depends on real usage and is not claimed here.

Infrastructure cost: not measured (no cloud deployment).
