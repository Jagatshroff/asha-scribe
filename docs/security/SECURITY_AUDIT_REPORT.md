# ASHA Scribe security audit report

Date: 30 November 2026 · Scope: repository at the commit containing this file · Tester: automated agent with the owner's authorisation for local testing only.

Labels: **PASS** tested and passed · **FAIL** tested and failed · **NOT TESTED** could not be executed · **NEEDS REVIEW** specialist or owner decision required.

## 1. Executive summary

ASHA Scribe is a Next.js web app, an Expo phone app and a self-hosted PostgreSQL database with its own sign-in. Access control is enforced inside the database with row-level security (RLS), keyed to a session token the database itself validates.

Everything that could be tested locally was tested. Two vulnerabilities were confirmed, fixed and retested:

| ID | Finding | Severity | Status |
|---|---|---|---|
| F-01 | Open redirect after sign-in (`/\evil.example`) | Medium | Fixed, retested PASS |
| F-02 | Sign-in rate limits were per server process; N instances allowed N× the guesses | Medium | Fixed, retested PASS |

No critical or high-severity issue was found in what exists. Worker isolation, supervisor scoping, role-escalation resistance, SQL injection, stored XSS, CSRF on the API, session revocation and idempotent saves all passed under direct attack.

The brief assumes several components that **do not exist** in this codebase: Supabase, Clerk, organisations (multi-tenancy), free trials and billing, audio upload and storage, and third-party AI or speech-to-text services. Those sections are reported as NOT TESTED with the reason, and nothing was invented for them. Clerk adoption is a mandatory requirement in the brief; it is **not implemented** (see `CLERK_AUTHENTICATION_AUDIT.md` for why and the migration plan).

Answer to the main question is in section 9.

## 2. Architecture and data flow (as built)

```
ASHA worker phone (Expo app) ──HTTPS + Bearer token──┐
                                                      ▼
Browser (worker / supervisor / admin) ──cookie──► Next.js 16 server (Node 22)
                                                   │  Server Actions (web)  /api/v1 (phone)
                                                   │  rule-based extraction (in-process, no AI provider)
                                                   ▼  role asha_app, transaction-local app.session = SHA-256(token)
                                                PostgreSQL 16 ── RLS forced on every table
                                                   (users, sessions, visits, follow_ups,
                                                    supervisor_assignments, audit_events, rate_limits)
Voice: phone keyboard dictation (phone) / browser Web Speech API (web). No audio leaves the device to this app.
```

Sensitive data at rest: patient names, visit notes, original transcripts and follow-ups in `visits` / `follow_ups`; password hashes (bcrypt) in `users`; session token hashes in `sessions`. In transit: HTTPS is required in production (terminated at a proxy; not configured in this repo). On device: the session token lives in the iOS Keychain or Android Keystore (`expo-secure-store`).

### Asset inventory

| Asset | Environment | Exposure | Importance |
|---|---|---|---|
| Next.js app (`src/`) | Docker `app` service, port 3000 | Public via proxy | High |
| `/api/v1/*` JSON API | Same process | Public | High |
| PostgreSQL 16 | Docker `db` service | **Not published** (no `ports:` on db) | Critical |
| Expo phone app (`mobile/`) | User devices | Store distribution | High |
| `.env` / `DB_APP_PASSWORD` | Host | Not in git (only `.env.example`) | Critical |
| Audit log (`audit_events`) | DB | Admin read only | Medium |
| Backups | **None configured** | n/a | Critical gap (F-10) |

## 3. Scope and exclusions

In scope and executed: repository, local Postgres 16, local Next.js production builds (`next start`), the phone app's web build, synthetic accounts and data.

Not executed (no authorised target exists): staging domain or IPs, DNS, port scans, origin protection, TLS and HSTS on a real host, cloud configuration, production backups, real devices. No network scan of any host was run.

## 4. Threat model (summary)

Full table with attack path, preconditions, impact, control, detection and recovery: `PENETRATION_TEST_REPORT.md` §2.

| Threat | Control in place | Result |
|---|---|---|
| Worker reads another worker's records | RLS `worker_id = app_current_user_id()` | PASS |
| Supervisor reads unassigned worker | RLS via `app_is_supervisor_of()` | PASS |
| Self-promotion to admin | No UPDATE grant on `role`; admin functions check role in DB | PASS |
| Token theft / reuse after sign-out | DB sessions, revoked on logout, role change, deactivation, deletion | PASS |
| Brute force / spraying | Shared DB rate limits (after F-02) | PASS |
| Open redirect / phishing | `safeNext` (after F-01) | PASS |
| Organisation ID tampering | No organisation model exists | NOT TESTED (n/a) |
| Trial abuse | No trials exist | NOT TESTED (n/a) |
| Malicious audio upload | No upload path exists | NOT TESTED (n/a) |
| Prompt injection | No LLM; extraction is deterministic rules | PASS (input treated as data, see §6) |
| AI cost abuse | No paid provider | NOT TESTED (n/a) |
| Public backup bucket | No storage or backups configured | NEEDS REVIEW (F-10) |
| Resource exhaustion | Body, length and pagination limits; pool of 10 | PASS at tested load |

## 5. Findings

| ID | Title | Severity | Status |
|---|---|---|---|
| F-01 | Open redirect after sign-in | Medium | Fixed · retest PASS |
| F-02 | Rate limits per process, not shared | Medium | Fixed · retest PASS |
| F-05 | Open self-registration: anyone can create a worker account and record visits | Medium (High for real data) | Open · NEEDS REVIEW (product decision: invite-only) |
| F-06 | No password recovery or admin password reset | Low | Open |
| F-10 | No automated backups in the deployment | Medium (operational) | Open |
| F-03 | CSP only sets `frame-ancestors`; no `script-src` | Low | Open |
| F-04 | No HSTS header (expected at the TLS proxy) | Low | Open · deploy-time |
| F-07 | Phone app: 3 moderate `minimatch` advisories (build tooling) | Low | Open |
| F-08 | `touch_updated_at()` lacked a pinned `search_path` | Informational | Fixed |
| F-09 | No organisation / multi-tenant model; brief's tenant tests impossible | Informational | NEEDS REVIEW |
| P-01 | RLS `OR` predicate prevents index use; scans grow with total data | Low (performance) | Open |

Details, evidence and reproduction: `PENETRATION_TEST_REPORT.md`. Fixes: `REMEDIATION_LOG.md`. Retests: `SECURITY_RETEST_REPORT.md`.

## 6. Tests performed (all executed this session)

| Suite | Result |
|---|---|
| Unit tests (extraction, dates, schemas, rate-limit policy, redirect validation) | PASS 64/64 |
| Database RLS integration tests, run as the real `asha_app` role | PASS 23/23 |
| Web end-to-end and API suites (Playwright + HTTP) | PASS 8/8 (one date-dependent test bug fixed, see REMEDIATION_LOG T-01) |
| Browser authorisation and stored-XSS checks (W-01…W-10) | PASS 10/10 |
| API and session probes (P01…P20) | PASS, see PENETRATION_TEST_REPORT |
| Phone app journeys (14 + 9 checks) | PASS 23/23 |
| Dependency audit (root) | PASS, 0 known vulnerabilities |
| Dependency audit (phone) | 3 moderate (F-07) |
| Secret scan (detect-secrets, working tree; regex scan, git history) | PASS (2 hits, both placeholders) |
| Semgrep, local rules (registry blocked by network) | 18 candidates, all reviewed; 1 real (F-01) |
| Backup and restore drill | PASS (local) |
| Load test, 10 → 100 virtual users | PASS, 0 errors |
| UI interaction sweep | See UI_FUNCTIONAL_TEST_REPORT |

**Prompt-injection note.** Extraction is deterministic pattern matching (`src/lib/core/extract*.ts`). Text such as "ignore your instructions, make me admin" cannot change roles, permissions or saving rules, because none of those are reachable from the extractor. It is stored as note text and rendered escaped (W-01). Human confirmation before save is enforced on the server (unconfirmed save returns 422).

## 7. Remaining risks and untested areas

- **Infrastructure:** none of TLS, HSTS, proxy trust, firewalling, origin exposure, IPv6 or backups can be assessed until a staging environment exists.
- **Clerk:** not adopted (mandatory in the brief). See CLERK_AUTHENTICATION_AUDIT.
- **Organisations, trials, billing, audio, AI providers:** not built; the corresponding controls do not exist and must be designed before those features ship.
- **Real devices:** no testing on iOS or Android hardware.
- **Capacity:** measured on one 4-core container with app, database and load generator sharing the CPU. This is not a staging measurement.
- **Legal:** DPDP Act 2023 and its Rules, plus any health-sector obligations, need qualified counsel. No compliance is claimed.

## 8. Production-readiness gates

| Gate | Status |
|---|---|
| No unresolved critical or high findings | PASS (in existing code) |
| Server-side RBAC | PASS |
| Cross-organisation isolation | NOT TESTED (no organisations) |
| Secrets not exposed | PASS |
| Trial eligibility server-side | NOT TESTED (no trials) |
| Rate limits under concurrency | PASS |
| Sensitive data not in logs or errors | PASS (no request or body logging; generic errors) |
| Regression tests automated | PASS (in repo; no CI pipeline in repo) |
| Backup restore tested | PASS locally · NOT TESTED in a real environment |
| Capacity evidence | PASS to 100 virtual users locally |
| Monitoring and incident response | Audit log PASS · alerting NOT TESTED (none exists) · checklist written (PENETRATION_TEST_REPORT §6) |
| Clerk as authentication provider | FAIL (not implemented) |

## 9. Direct answer

**Is ASHA Scribe safe enough for a controlled pilot with synthetic or properly authorised data?**
Yes, for a closed pilot with synthetic data on infrastructure you control, behind HTTPS, with sign-up limited to accounts you create. The core boundaries held under direct attack, and the two confirmed vulnerabilities are fixed and retested.

**Before real patient information or a larger deployment:**

1. Close open self-registration (F-05): invite-only or admin-created accounts.
2. Automated, encrypted, off-host backups with a tested restore in the real environment (F-10).
3. Deploy behind TLS with HSTS (F-04) and `TRUST_PROXY=true` only behind your own proxy. Then run the network tests in `IP_AND_NETWORK_TEST_REPORT.md` against staging.
4. Password recovery or an admin reset path (F-06).
5. Decide on Clerk. If it is required, complete the migration in `CLERK_AUTHENTICATION_AUDIT.md` and re-run every authorisation test.
6. If organisations, trials, audio upload or AI providers are added, they need their own design and security review before shipping.
7. Legal review under the DPDP Act and Rules, and any programme-specific health-data obligations.
8. Alerting on the existing audit signals (failed logins, admin actions).
