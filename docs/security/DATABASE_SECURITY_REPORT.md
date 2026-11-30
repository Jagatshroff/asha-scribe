# Database security report

PostgreSQL 16, self-hosted (not Supabase). Raw catalog output: `evidence/db-catalog-audit.txt`.

## 1. Roles

| Role | Login | Superuser | BYPASSRLS | Purpose |
|---|---|---|---|---|
| `asha_owner` | no | no | yes | Owns tables and functions; migrations only |
| `asha_app` | yes | no | **no** | Runtime role used by the app |

`asha_app` cannot CREATE in `public` or `extensions` (PASS). Postgres listens on localhost only in development, and the Docker `db` service publishes no port (PASS). SSL is on; password encryption is scram-sha-256.

## 2. Tables, RLS and grants

| Table | RLS enabled | RLS forced | `asha_app` grants |
|---|---|---|---|
| users | ✓ | ✓ | SELECT (no `password_hash`), UPDATE (`full_name`, `preferred_language` only) |
| sessions | ✓ | ✓ | none (functions only) |
| visits | ✓ | ✓ | SELECT, INSERT, UPDATE, DELETE |
| follow_ups | ✓ | ✓ | SELECT, INSERT, UPDATE, DELETE |
| supervisor_assignments | ✓ | ✓ | SELECT |
| audit_events | ✓ | ✓ | SELECT (admin policy) |
| rate_limits (new, 004) | ✓ | ✓ | none (functions only) |
| schema_migrations | — | — | none |

## 3. Policies (write side)

| Table | Command | USING | WITH CHECK |
|---|---|---|---|
| visits, follow_ups | INSERT | — | `worker_id = me AND role = asha_worker` |
| visits, follow_ups | UPDATE | `worker_id = me AND role = asha_worker` | `worker_id = me` (cannot reassign) |
| visits, follow_ups | DELETE | `worker_id = me AND role = asha_worker` | — |
| users | UPDATE | `id = me` | `id = me` |

Identity (`me`) comes from `app_current_user_id()`: the SHA-256 of the session token, set transaction-locally and looked up in `sessions` inside the database. The app cannot name a user id. All 16 SECURITY DEFINER functions pin `search_path`; `touch_updated_at` was fixed in migration 004 (F-08).

## 4. Role-based results (executed as `asha_app`)

`npm run test:integration`: **23/23 PASS**. Covers:
- worker isolation
- no privilege escalation
- supervisor scope
- admin scope (no patient data)
- idempotent save
- audit trail without patient text
- account deletion (3 tests)
- shared rate limits (3 tests, including 40 concurrent hits → exactly 5 allowed)

| Actor | Own records | Other worker | Assigned worker | Unassigned worker | Change own role |
|---|---|---|---|---|---|
| Anonymous | — | denied | denied | denied | denied |
| Worker | read/write | denied | — | — | denied |
| Supervisor | — | — | read | denied | denied |
| Admin | — | no patient rows | no patient rows | no patient rows | via function only, never self |

Cross-organisation: **NOT TESTED**, as there is no organisation model (F-09).

## 5. Constraints and integrity

| Rule | Enforced by | Result |
|---|---|---|
| One visit per (worker, clientRequestId) | unique constraint | PASS: 10 concurrent saves → 1 row |
| Follow-up belongs to the same worker as its visit | composite FK `(visit_id, worker_id)` | PASS |
| Completed ⇔ completed_at set | CHECK | PASS (rejected a bad seed row during load setup) |
| Email lower-case, valid shape, unique | CHECK + unique | PASS |
| Visit date not in the far future, real calendar date | zod (server) + `date` type | PASS (P12, P13) |
| Save + follow-ups atomic | single transaction | PASS |
| Delete visit removes its follow-ups | `on delete cascade` | PASS (by design) |
| Timestamps | `timestamptz`; "today" in Asia/Kolkata | PASS |

## 6. Indexes and queries (10,000 visits, 15,040 follow-ups)

Search and overdue queries run in about 2 ms. The RLS `OR` predicate stops the planner using `(worker_id, …)` indexes, so scans grow with total data, not the worker's own data (P-01). There is no trigram index for `ilike '%…%'` search; add `pg_trgm` beyond roughly 100k visits.

## 7. Backup and restore drill (local)

`pg_dump -Fc` (0.38 s, 72 KB) → new database → `pg_restore` (0.10 s).

| Check | Original | Restored |
|---|---|---|
| users / visits / follow_ups / audit_events | 32 / 34 / 39 / 618 | 32 / 34 / 39 / 618 |
| Policies | 12 | 12 |
| Tables with forced RLS | 7 | 7 |
| Constraints | 32 | 32 |
| `asha_app` grants | 10 | 10 |
| SECURITY DEFINER functions | 16 | 16 |
| RLS active for `asha_app` without session | 0 rows visible | 0 rows visible |
| Sign-in works | yes | yes |

The restore drill passes locally. Production backup frequency, retention, encryption, RPO and RTO are **NOT TESTED**: no backup job exists (F-10). The first restore attempt failed because of a test-setup mistake (pre-creating a schema); the documented procedure is plain `createdb` then `pg_restore`.
