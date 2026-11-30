# Clerk and Supabase integration report

**Not applicable as built.** The repository uses neither Clerk nor Supabase.

| Item from the brief | Finding |
|---|---|
| Supabase Auth active? | No. Not present (no dependency, no config, no code reference) |
| Supabase database / Data API / Realtime / Storage / Edge Functions | Not used. Self-hosted PostgreSQL 16 with direct server-side connections; no public data API |
| Service-role key exposure | Not applicable. The runtime DB role (`asha_app`) has no BYPASSRLS, and its password is server-only (`.env`, not in git, not in client bundles; confirmed by secret scan) |
| Clerk third-party auth into Supabase | Not applicable |
| JWT issuer / signature / claims in RLS | Not applicable. RLS identity comes from a database-validated opaque session, not a JWT |

If the project moves to Supabase, its RLS policies port almost unchanged. Replace `app_current_user_id()` with a lookup on `auth.jwt() ->> 'sub'` mapped to `users.clerk_user_id`, configure Clerk as a third-party auth provider in Supabase, and re-run `tests/integration` against the Supabase project with real Clerk-issued tokens. The Clerk-side plan is in `CLERK_AUTHENTICATION_AUDIT.md`.
