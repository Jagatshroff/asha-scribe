# Remediation log

| ID | Description | Files changed | Fix | Regression test | Retest | Remaining work |
|---|---|---|---|---|---|---|
| F-01 | Open redirect after sign-in via `/\host` | `src/lib/core/safe-next.ts` (new), `src/app/actions/auth.ts` | Reject `\` and control characters; parse against a fixed origin; require same origin | `tests/unit/safe-next.test.ts` | PASS: same attack lands on `/dashboard` | — |
| F-02 | Sign-in and sign-up limits in process memory | `db/migrations/004_shared_rate_limits.sql`, `src/lib/server/rate-limit.ts` (new), `src/lib/core/login-guard.ts`, `src/app/actions/auth.ts`, `src/app/api/v1/auth/login/route.ts`, `src/lib/server/account.ts` | Counters in PostgreSQL, atomic upsert, keys SHA-256 hashed, app role has function access only | `tests/integration/rls.test.ts` "shared rate limits" (3 tests); `tests/unit/login-guard.test.ts` (rules) | PASS: two instances share one budget; owner on another device unaffected | — |
| F-08 | `touch_updated_at()` without pinned `search_path` | `db/migrations/004_shared_rate_limits.sql` | `alter function … set search_path` | Catalog check in `evidence/db-catalog-audit.txt` | PASS | — |
| UI-A11Y-01 | Phone back button announced "(tabs), back" | `mobile/src/app/_layout.tsx` | Title "Home" on the tabs route | Accessibility-tree check | PASS: "Home, back" | — |
| T-01 | Web journey test assumed one ambiguous date (fails on Mondays) | `tests/e2e/journey.test.ts` | Resolve every ambiguous date | The test itself | PASS 8/8 | — |
| F-05 | Open self-registration | — | Not changed: needs a product decision | — | — | Invite-only or admin-created accounts before real data |
| F-06 | No password recovery | — | Not changed | — | — | Admin reset or email recovery |
| F-10 | No backups | — | Not changed | Restore drill documented | — | Scheduled encrypted off-host backups and a restore drill in the real environment |
| F-03 | CSP without `script-src` | — | Not changed | — | — | Nonce-based CSP in `src/proxy.ts` |
| F-04 | No HSTS | — | Not changed (proxy setting) | — | — | Set at the TLS proxy |
| F-07 | `minimatch` advisory (phone build tooling) | — | Not changed (fix would downgrade Expo) | — | — | Next Expo patch |
| P-01 | RLS `OR` defeats indexes | — | Not changed | — | — | Explicit `worker_id = app_current_user_id()` in worker queries |
