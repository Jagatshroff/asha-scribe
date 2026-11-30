# Clerk authentication audit

## Status: Clerk is integrated (branch `clerk-migration`)

Plan A (full migration) was approved and carried out against the development instance of Clerk application
`ASHA Scribe`. The password sign-in, its forms, its API endpoints and its cookie are removed from the app; the
old database functions remain unused for one release as a rollback path, then go.

| Area | Result |
|---|---|
| Web: `ClerkProvider`, `clerkMiddleware` in `src/proxy.ts`, `<SignIn/>` at `/login`, `<SignUp/>` at `/signup`, Clerk sign-out | Done, tested |
| Identity into the database (`db/migrations/005`): Clerk session → session row, RLS unchanged | Done, 7 new DB tests PASS |
| Existing users imported with bcrypt hashes, linked by `external_id` | 5 demo users; old passwords verified in Clerk |
| Phone app on `@clerk/expo` custom flow (password + new-device email code), token in secure store | Done, 16 + 9 checks PASS |
| API accepts only Clerk bearer tokens; tampered or foreign tokens refused | PASS |
| Revoked Clerk session | Refused 66 s after revoke (token lifetime 60 s). Previously instant. |
| Account deletion: reverification within 10 min, DB anonymised, Clerk user deleted | PASS (phone) |
| Starts without keys: pages explain, API 503 | PASS |
| Roles and supervisor scope from the database, not Clerk claims | PASS (supervisor and admin tests) |
| Open redirect via `redirect_url` after sign-in | **NOT CONFIRMED.** The automated retest could not get past Clerk's new-device step in this sandbox; retest by hand |

### Security trade-offs to know

1. **Trust boundary.** The database used to accept only session tokens the app could not forge. Now the app server
   asserts "Clerk verified this user". A compromised app server (or `asha_app` password) can act as any linked user.
   Roles still cannot be raised from the app role.
2. **Revocation window.** Up to 60 seconds after Clerk revokes a session. Deactivation inside ASHA Scribe is still
   immediate.
3. **Clerk instance settings.** Phone number is required, sign-up is public, Google and Apple sign-in are on.
   Demo accounts use Clerk's reserved test numbers. Decide these settings before real users.

---

## Original assessment (before migration)

## Status: Clerk is NOT integrated

Clerk is **not** the authentication provider, and none of the 30 Clerk test cases were run. Authentication today is the app's own system:
- bcrypt password hashes inside PostgreSQL
- opaque 32-byte session tokens, stored as SHA-256
- cookie for web, bearer token for the phone API
- the database itself resolves identity for RLS

There is exactly one authentication system. No Supabase Auth exists, so there is nothing competing.

## Why it was not done in this audit

1. **Credentials:** it needs a Clerk application (publishable and secret keys, webhook signing secret). None were provided.
2. **Network:** Clerk's APIs are not reachable from this environment. Calls to unapproved hosts are refused by the network proxy.
3. **Architecture:** it replaces the identity root of the whole security model. Today RLS trusts a session the database validates itself. With Clerk, the database must instead trust a signed JWT, and the brief says not to change authentication without a migration plan and approval. Swapping it mid-audit would also invalidate every result above.

## Migration plan (for approval)

1. **Clerk setup:** create the Clerk app; enable email + password, email verification, MFA (required for supervisor and admin), Organizations, and custom roles `org:asha_worker`, `org:supervisor`, `org:admin`.
2. **Next.js:** add `@clerk/nextjs` (version matched to Next 16), `ClerkProvider`, and `clerkMiddleware` in `src/proxy.ts`. Protect server actions and route handlers with server-side `auth()`.
3. **Phone app:** use `@clerk/clerk-expo` with `tokenCache` on `expo-secure-store`. The API accepts a Clerk session token as the bearer token.
4. **Database identity:**
   - Add `users.clerk_user_id unique` and `org_id`.
   - The app verifies the Clerk JWT (JWKS, issuer, audience, expiry) on every request, then calls a SECURITY DEFINER `app_set_identity(clerk_user_id, org_id, role_claim)` that maps to the internal user. Transaction-local, as today.
   - RLS policies stay as written; only the source of `app_current_user_id()` changes.
5. **Supervisor scope:** stays in `supervisor_assignments`, not in Clerk roles, so supervisors only see assigned workers even within their organisation.
6. **Webhooks:**
   - `user.created/updated/deleted` and `organizationMembership.*`, verified with Svix signatures and stored by event id (idempotent).
   - Access decisions use the live session claims, not webhook-synced rows.
   - Deletion and suspension also revoke via the Clerk API.
7. **Migration of existing users:** import into Clerk with bcrypt hashes (Clerk supports bcrypt import), map ids, run both paths for one release behind a flag, then remove `auth_login`, `sessions` and the password columns.
8. **Retest:** all 30 Clerk test cases, plus the existing RLS, authorisation and penetration suites, with Clerk's Playwright testing tokens on a development instance.

## Answers

- **Is Clerk correctly integrated?** No. It is not integrated.
- **Are Supabase Auth components active?** No. Supabase is not used at all.
