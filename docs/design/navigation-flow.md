# Navigation flow (phone app)

![Welcome, onboarding, sign in, home](entry-flow.png)

## Steps, in order

1. When the user first opens the app, they are welcomed with the welcome screen.
2. After they click **Next**, they are redirected to the onboarding, which is direct in the app.
3. After onboarding, they sign in. The inclusion of a pricing page is undecided (**pending**, not implemented).
4. After sign-in, they are welcomed with everything else, such as the home screen.

## Flow diagram

```
App launch  ──►  /  (launch router: src/app/index.tsx)
                 │
                 ├─ signed in (saved session valid) ─────────────────────────► (tabs) Home
                 ├─ signed out, intro already seen ──► /login
                 └─ signed out, first launch ────────► /welcome
                                                          │ Next
                                                          ▼
                                                     /onboarding  (3 steps, Back/Next)
                                                          │ Continue to sign in
                                                          │ (marks intro seen)
                                                          ▼
                                                       /login
                                                          │ successful sign-in
                                                          ▼
                                                 afterSignInRoute()
                                                 [ PENDING: pricing ]   ← decision point, no screen
                                                          │
                                                          ▼
                                                 (tabs) Home · Record · Visits · Follow-ups · Account
```

Signed-out guard (`src/app/_layout.tsx`): a signed-out user may only see
`welcome`, `onboarding` and `login`; any other route sends them to `/login`.
Signing out or deleting the account returns to `/login`, not the welcome
screen, because the intro has already been seen on that device.

## Implementation

| Step | File | Change |
|---|---|---|
| Launch routing | `src/app/index.tsx` | Waits for the saved session check and the intro flag, then routes as in the diagram |
| First-launch flag | `src/lib/flow.ts` | `introSeen()` / `markIntroSeen()`: secure store on phones, `localStorage` on web |
| Welcome | `src/app/welcome.tsx` | Title, one-line description, **Next** → `/onboarding` |
| Onboarding | `src/app/onboarding.tsx` | 3 in-app steps; last step marks the intro seen and replaces the stack with `/login` |
| Sign in | `src/app/login.tsx` | On success, `router.replace(afterSignInRoute())`; swipe-back disabled so the user cannot return to onboarding |
| Pricing (pending) | `src/lib/flow.ts` → `afterSignInRoute()` | Returns home. The only place a pricing step would be inserted; nothing else exists |
| Guard | `src/app/_layout.tsx` | `SIGNED_OUT_ROUTES = { welcome, onboarding, login }` |

## Pricing decision: what to change if approved

Placeholder only; not implemented.

```ts
// src/lib/flow.ts
export function afterSignInRoute(/* user, entitlement */) {
  // if (PRICING_ENABLED && !entitlement.active) return '/pricing';
  return '/(tabs)';
}
// Add src/app/pricing.tsx, register it in the root Stack, and add 'pricing'
// to SIGNED_OUT_ROUTES only if it must be reachable before sign-in.
// Digital subscriptions must use Apple In-App Purchase / Google Play Billing.
```

## Checks (`mobile/e2e/entry-flow.cjs`)

- [x] Welcome screen appears on first launch.
- [x] **Next** redirects to onboarding.
- [x] Sign-in flow follows onboarding.
- [x] Pricing marked "pending" without implementation.
- [x] Home loads after successful sign-in.
- [x] Later launches skip the intro (sign-in, or home when still signed in).
- [x] A signed-out deep link goes to sign-in.
