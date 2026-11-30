# Clerk authentication audit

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
