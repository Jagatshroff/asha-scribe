# Penetration test report

Method: OWASP WSTG-style stages (scope → recon → threat model → discovery → bounded exploitation → impact → evidence → fix → retest). Targets: local builds only (`next start` on localhost:3100/3101/3200, PostgreSQL 16 on localhost, phone app web build on localhost:8081). Accounts: demo and synthetic only. No external host was contacted.

## 1. Scope and recon

| Item | Value |
|---|---|
| Web routes | 11 app pages, 4 public pages (`/login`, `/signup`, `/privacy`, `/forbidden`), `/auth/expired` |
| API | 11 routes under `/api/v1` (login, logout, me, me/delete, dashboard, extract, visits, visits/[id], follow-ups, follow-ups/[id]/complete, follow-ups/[id]/reopen) |
| Server actions | auth, visits, records, profile, admin |
| Auth | Own: bcrypt in DB, 32-byte random tokens, SHA-256 stored, cookie (web) / bearer (API) |
| Data | PostgreSQL 16, 7 tables with forced RLS, 16 SECURITY DEFINER functions |
| Third parties | None at runtime (no AI, speech, storage, payments, analytics) |

### Endpoint inventory

| Endpoint | Method | Auth | Role | Validation | Rate limit | Returns | Side effects |
|---|---|---|---|---|---|---|---|
| /api/v1/auth/login | POST | none | any | zod; email+password | shared DB limits (F-02 fix) | token, user | session row, audit |
| /api/v1/auth/logout | POST | bearer | any | — | — | ok | deletes session |
| /api/v1/me | GET | bearer | any | — | — | own profile | — |
| /api/v1/me/delete | POST | bearer | non-admin | zod; password | login limits | ok | anonymise, revoke sessions, audit |
| /api/v1/dashboard | GET | bearer | worker | — | — | own counts and lists | — |
| /api/v1/extract | POST | bearer | worker | zod; text ≤ 10,000, body size capped | — | extraction | none (pure) |
| /api/v1/visits | GET | bearer | worker | q (escaped LIKE), limit ≤ 500 | — | own visits | — |
| /api/v1/visits | POST | bearer | worker | zod strict; confirmed must be true | — | visit id | visit + follow-ups in one transaction; idempotent on clientRequestId |
| /api/v1/visits/[id] | GET | bearer | worker | uuid | — | own visit | — |
| /api/v1/follow-ups | GET | bearer | worker | enum, default pending | — | own follow-ups | — |
| /api/v1/follow-ups/[id]/complete, /reopen | POST | bearer | worker | uuid | — | ok | status update, audit |

CORS: allow-list from `API_CORS_ORIGINS` only. The API ignores cookies, so there is no CSRF surface. Server actions use Next.js's built-in Origin check.

## 2. Threat model

| # | Threat | Attack path | Asset | Preconditions | Impact | Preventive control | Detection | Recovery |
|---|---|---|---|---|---|---|---|---|
| T1 | Worker reads others' records | Change visit or follow-up id in URL or API | Patient records | Valid worker account | Confidentiality breach | RLS on worker_id from DB session | `audit_events` reads not logged (gap) | Revoke sessions |
| T2 | Supervisor overreach | Open unassigned worker's id | Patient records | Supervisor account | Breach | RLS + `app_is_supervisor_of` | — | Remove assignment |
| T3 | Privilege escalation | Send role in body; UPDATE users.role | All data | Any account | Full compromise | No column grant; strict zod; admin checks in DB | `admin.role_changed` audit | Role reset, sessions killed |
| T4 | Token theft or reuse | Replay old bearer token | Session | Stolen token | Account takeover | Hashed DB sessions, TTL, revoked on logout, role change, deactivation, deletion | `auth.login` audit | Deactivate user |
| T5 | Brute force or spraying | Many logins, rotate XFF | Accounts | Network access | Takeover | Shared DB limits; XFF trusted only with TRUST_PROXY | `auth.login_failed` audit | Lockout window |
| T6 | Phishing via redirect | `?next=/\evil` | Users | Victim clicks link | Credential theft | `safeNext` (F-01) | — | — |
| T7 | Stored XSS | Script in patient name or notes | Sessions | Worker account | Session theft | React escaping; no raw HTML | — | — |
| T8 | SQL injection | Search q, ids | DB | Any account | Full breach | Parameterised queries only (verified) | DB errors not leaked | — |
| T9 | Duplicate or partial saves | Retry or double click | Data integrity | — | Wrong records | Unique (worker, clientRequestId), single transaction | — | — |
| T10 | Open sign-up abuse | Script account creation | Data quality, DoS | Public sign-up | Junk accounts, data entry by outsiders | Sign-up rate limit only | `user.registered` audit | Deactivate (F-05) |
| T11 | Resource exhaustion | Large bodies, huge search, many requests | Availability | Network access | Outage | Body caps, limit ≤ 500, pool 10 | None (no alerting) | Restart |
| T12 | Backup exposure or loss | No backups | All data | Disk failure | Total loss | None (F-10) | — | None |
| T13 | Prompt injection | Instructions in transcript | Permissions | — | — | No LLM; extractor cannot reach auth or permissions | — | — |
| T14–T18 | Organisation tampering, trial abuse, billing bypass, audio upload, AI cost abuse | — | — | Features do not exist | — | — | — | — |

## 3. Results by category

| # | Category | Result | Evidence |
|---|---|---|---|
| 1 | Authentication bypass | PASS | P06–P08 (cookie-only, malformed, wrong scheme → 401); W-10 |
| 2 | Session management | PASS | logout kills token (e2e), deactivation → 401 (P18), expiry → 401 (P19), role change deletes sessions (DB function) |
| 3 | Broken access control | PASS | W-02…W-09, P04–P05, RLS integration tests (23) |
| 4 | Privilege escalation | PASS | mass-assignment `role`/`ashaId` rejected; no UPDATE grant on role; RLS tests |
| 5 | Cross-organisation access | NOT TESTED | no organisation model (F-09) |
| 6 | IDOR | PASS | W-02 (404), API IDOR (404), supervisor unassigned (W-05) |
| 7 | SQL injection | PASS | login and search probes; Semgrep plus manual review of all 18 interpolations |
| 8 | XSS | PASS | W-01: `<img onerror>` stored, rendered as text, no dialog |
| 9 | CSRF | PASS | API refuses cookies (P06); server actions Origin-checked by Next.js |
| 10 | SSRF | PASS (n/a) | no server-side fetch of user-supplied URLs (Semgrep rule, 0 hits) |
| 11 | Path traversal | PASS | `..%2f` ids → 404 |
| 12 | File upload | NOT TESTED | no upload path exists |
| 13 | API security | PASS | strict schemas (P09–P13), 405 on wrong method, pagination caps |
| 14 | Rate-limit bypass | **FAIL → fixed** | F-02 (multi-instance); XFF rotation blocked (earlier test and unit tests) |
| 15 | OTP abuse | NOT TESTED | no OTP |
| 16 | Account-creation abuse | NEEDS REVIEW | F-05: open sign-up, per-device limit only |
| 17 | Trial abuse | NOT TESTED | no trials |
| 18 | Billing bypass | NOT TESTED | no billing |
| 19 | Webhook spoofing or replay | NOT TESTED | no webhooks |
| 20 | JWT manipulation | NOT TESTED (n/a) | opaque tokens, not JWTs; forged tokens → 401 |
| 21 | CORS | PASS | evil origin gets no ACAO header |
| 22 | Security headers | PASS with gaps | XFO DENY, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors; no script-src (F-03), no HSTS (F-04) |
| 23 | Storage misconfiguration | NOT TESTED | no object storage |
| 24 | Sensitive information exposure | PASS | errors generic (P20); no request logging; password_hash not readable by app role |
| 25 | Prompt injection | PASS (n/a for LLM) | deterministic extractor; see audit report §6 |
| 26 | AI cost abuse | NOT TESTED | no paid provider |
| 27 | RLS bypass | PASS | catalog audit: RLS forced on all tables, app role not BYPASSRLS, no CREATE on schemas |
| 28 | Network-origin exposure | NOT TESTED | no staging host; DB port not published in compose (config review PASS) |
| 29 | Dependencies | PASS root / Low phone | npm audit: root 0; phone 3 moderate (F-07) |
| 30 | Deployment configuration | PASS with gaps | non-root container, no secrets baked in, DB unpublished; no backups (F-10), no CI in repo |

## 4. Confirmed findings

### F-01 Open redirect after sign-in (Medium)

- **Component:** `src/app/actions/auth.ts` (`safeNext`).
- **Precondition:** victim opens a crafted link and signs in. **Account:** asha1 (demo).
- **Procedure:** `GET /login?next=%2F%5Cevil.example%2Fphish`, then sign in with valid credentials.
- **Expected:** stay on the site. **Observed:** the browser navigated to `http://evil.example/phish`. The check accepted any value starting with `/` but not `//`; browsers read `\` as `/`.
- **Impact:** a convincing phishing step straight after a genuine sign-in.
- **Fix:** `src/lib/core/safe-next.ts` rejects backslashes and control characters, parses against a fixed origin, and requires the same origin.
- **Retest:** same procedure lands on `/dashboard`; regression test `tests/unit/safe-next.test.ts`.

### F-02 Rate limits per process (Medium)

- **Component:** `src/lib/core/login-guard.ts` (in-memory).
- **Procedure:** two `next start` instances; 7 wrong passwords for asha2 from one device against each.
- **Observed:** 5 attempts allowed on each instance (10 in total); N instances allow 5N.
- **Impact:** brute-force protection weakens linearly with horizontal scaling.
- **Fix:** `db/migrations/004_shared_rate_limits.sql` (atomic upsert, hashed keys, app role has function access only) and `src/lib/server/rate-limit.ts`.
- **Retest:** 4 tries on A + 1 on B, then 429 on B. The owner from another device still signs in (200). Integration test: 40 concurrent hits at limit 5 → exactly 5 allowed.

### F-05 Open self-registration (Medium; High before real data)

- `/signup` lets anyone create an ASHA worker account and record visits. There is no programme approval, invitation or organisation binding.
- The only controls are the sign-up rate limit and admin deactivation after the fact.
- **Recommendation:** disable public sign-up (env flag), with admin-created accounts or one-time expiring invitations.
- **Status:** open, product decision.

### F-06 No password recovery (Low)

No reset flow and no admin reset. A worker who forgets a password is locked out permanently; the only recovery is a database operation.

### F-10 No backups configured (Medium, operational)

`docker-compose.yml` keeps data in a volume with no backup job. The restore procedure works (see DATABASE_SECURITY_REPORT §7), but nothing produces backups.

### F-03 / F-04 Headers (Low)

- **F-03:** CSP lacks `script-src`, `object-src` and `base-uri`. Fix with a nonce-based CSP via `src/proxy.ts`.
- **F-04:** HSTS is absent. Set it at the TLS proxy (`max-age=31536000; includeSubDomains`).

### F-07 Phone dependency advisory (Low)

`minimatch` 7–11 ReDoS (GHSA-g3hv-75wg-m249) via Expo build tooling. Not shipped in the app bundle. Upgrade with the next Expo SDK patch; `npm audit fix --force` would downgrade Expo and is not recommended.

### P-01 RLS predicate defeats indexes (Low, performance)

The policy `worker_id = me OR (supervisor AND assigned)` cannot use the `(worker_id, …)` index. The overdue query scanned 6,149 rows across all workers to return 45 (EXPLAIN in LOAD_AND_CAPACITY_REPORT). Fix: add explicit `worker_id = app_current_user_id()` to worker-only queries.

## 5. Manual verification log

Every high-risk scenario in the brief that applies to this codebase was performed by hand or with a single targeted script, not a scanner:
- record id swap (W-02, API IDOR)
- role field injection (P11-style mass assignment)
- direct API calls by the wrong role (P04, P05)
- frontend bypass (direct URLs W-03…W-08)
- revoked and expired session reuse (P18, P19)
- redirect abuse (F-01)
- multi-instance rate limits (F-02)
- concurrent duplicate saves (P14)

Scenarios that need organisations, invitations, webhooks, storage or billing are NOT TESTED because those features do not exist.

## 6. Incident-response checklist

1. **Account compromise:** deactivate the user (admin page; kills all sessions), review `audit_events` for the actor, reset the password via DB until F-06 is fixed.
2. **Data exposure:** identify affected rows from audit events, preserve logs, notify the programme lead and counsel (DPDP breach notification duties), rotate `DB_APP_PASSWORD`.
3. **Leaked credential:** rotate the DB password (`ALTER ROLE asha_app PASSWORD …`, update env, restart), revoke all sessions (`DELETE FROM sessions`).
4. **Outage:** check `pg_isready` and app health, restart containers, restore from latest backup (after F-10).
5. **Unexpected AI cost:** not applicable today. Add budget alerts before adding any paid provider.
