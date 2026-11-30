# Trial abuse prevention report

## Current state

ASHA Scribe has **no organisations, trials, subscriptions, billing, quotas or invitations**. All 20 trial-abuse test cases in the brief are therefore **NOT TESTED**: there is no trial to abuse and no code to test. Nothing in this report is an implementation claim.

What exists:
- **Open self-registration (F-05):** anyone can create an ASHA worker account.
- **Admin control:** admins can deactivate accounts, change roles and assign supervisors (all audited).
- **Sign-up limit:** sign-up is rate-limited per device (20 per 15 min, shared across instances).

Because workers use the app free and organisations pay, the abuse that matters today is **unauthorised people creating worker accounts and entering data**. It is not trial resets. Closing F-05 (invite-only) addresses that.

## Design for when organisation trials are added

1. **New tables:** `organisations` (verified identity, status), `org_memberships` (user, org, role), `entitlements` (org, state: pending_approval, trial, paid, suspended, expired, cancelled; server-set `starts_at`, `ends_at`), `trial_ledger` (one row per organisation identity, never deleted), `invitations` (hashed one-time token, expiry, org, role, `used_at`), `usage_counters` (org, period, metric, value).
2. **RLS:** every patient table gets `org_id`, and policies require membership *and* an active entitlement. The entitlement check lives in a SECURITY DEFINER function, like `app_current_user_id()`, so the client can never supply it.
3. **Trial eligibility:** keyed to the verified organisation (programme registration or legal identity, verified email domain, approved by a platform admin). It is not keyed to user accounts, so deleting and recreating a workspace or using new email addresses finds the existing ledger row.
4. **Invitations:** 32-byte random token, stored hashed, expires in 7 days, single use (`update … set used_at = now() where used_at is null returning`), bound to org and role.
5. **Quotas:** atomic `update usage_counters set value = value + $n where value + $n <= limit returning`, the same pattern as the shared rate limiter.
6. **Audit:** every entitlement change and trial extension is written to `audit_events`, through admin-only functions.
7. **IP signals:** used for rate limits and risk scoring only, never as the sole eligibility test (shared networks, CGNAT).

The 20 test cases in the brief become the acceptance tests for that feature.
