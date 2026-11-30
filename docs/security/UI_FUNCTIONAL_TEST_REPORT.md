# UI functional test report

## Result

| Metric | Value |
|---|---|
| Interactive controls discovered | 686 |
| Tested (PASS + FAIL) | 335 |
| Passed | 335 |
| Failed | 0 |
| Not tested | 351 |
| Blocked by missing dependency | 0 |
| **Tested coverage** = (passed + failed) / discovered | **48.8%** |

Coverage is **not** 100%. 351 controls were discovered and checked for presence, accessible name and keyboard reachability, but their outcome was not exercised by a test. They are NOT TESTED, not passed.

## Method

1. **Discovery.** Every page of both apps was rendered for every role (web: anonymous, worker, supervisor, admin; phone web build: anonymous, worker, supervisor), plus key states (review step, delete-confirmation open). Every button, link, text box, select, checkbox, radio, switch and tab was read from the accessibility tree, one row per occurrence.
2. **Links.** Web links were followed with the user's session and must land on the intended page (not an error, not sign-in). Every phone link was tapped and must open the right visit.
3. **Other controls.** PASS only when a passing end-to-end test operates that control by its label (web journey and API suites, browser authorisation suite, phone journey and entry-flow suites, all run this session). Only the first occurrence on a page is credited; later identical rows are NOT TESTED with a pointer to the one that passed.
4. **Failure rules.** No accessible name, not keyboard-focusable while enabled, broken navigation, or no effect: FAIL.

## Defects found

| ID | Control | Problem | Status |
|---|---|---|---|
| UI-A11Y-01 | Phone review and visit screens: back button | Screen readers announced "(tabs), back", an internal route-group name | Fixed. Re-checked: "Home, back" |
| T-01 | Web journey test | Test assumed one ambiguous date; on Mondays there are two. Test defect, app correct | Fixed |

No control was found that does nothing, does the wrong thing, or ignores a disabled state. Disabled-state enforcement was checked on Save visit (web and phone: disabled until confirmed and dates resolved; the server also rejects unconfirmed saves with 422).

## Workflows end to end (executed)

| Workflow | Web | Phone |
|---|---|---|
| Welcome → onboarding → sign in → home | n/a | PASS |
| Sign up → dashboard | PASS | n/a (accounts are issued) |
| Sign in, wrong password, sign out, token dead after sign-out | PASS | PASS |
| Describe → review → confirm → save once (double-click and 10 concurrent saves → one record) | PASS | PASS |
| Follow-up mark done, undo, reopen; persists after reload | PASS | PASS |
| Visit search, follow-up filters | PASS | PASS |
| Supervisor sees only assigned workers | PASS | n/a (phone refuses non-workers, PASS) |
| Admin cannot read patient records | PASS | n/a |
| Delete account (wrong password refused; deleted account cannot sign in) | n/a | PASS |
| Voice recording | NOT TESTED: uses the browser or keyboard speech service, which cannot run headless |  |
| Audio upload, invitations, organisation settings, subscriptions, usage, export, notifications | Not built | Not built |

## Responsive and accessibility

Phone app checked at 390×844, tablet 1024×1366 and landscape 844×390 with no horizontal overflow. Web journey runs at 390×844. Keyboard reachability was checked for every discovered control. Real-device VoiceOver and TalkBack passes: NOT TESTED.

## Not tested, by page

| App | Role | Page | PASS | NOT TESTED | FAIL |
|---|---|---|---|---|---|
| phone | anonymous | login | 4 | 1 | 0 |
| phone | anonymous | onboarding | 1 | 0 | 0 |
| phone | anonymous | welcome | 1 | 0 | 0 |
| phone | supervisor | not-a-worker screen | 0 | 1 | 0 |
| phone | worker | account | 1 | 7 | 0 |
| phone | worker | account (delete confirm open) | 2 | 8 | 0 |
| phone | worker | follow-ups | 33 | 38 | 0 |
| phone | worker | home | 20 | 17 | 0 |
| phone | worker | record | 2 | 9 | 0 |
| phone | worker | review | 5 | 29 | 0 |
| phone | worker | visit detail | 1 | 0 | 0 |
| phone | worker | visits | 21 | 5 | 0 |
| web | admin | /admin | 3 | 111 | 0 |
| web | admin | /profile | 4 | 4 | 0 |
| web | anonymous | /login | 3 | 1 | 0 |
| web | anonymous | /privacy | 1 | 0 | 0 |
| web | anonymous | /signup | 3 | 3 | 0 |
| web | supervisor | /profile | 4 | 4 | 0 |
| web | supervisor | /supervisor | 11 | 1 | 0 |
| web | supervisor | /supervisor/{id} | 55 | 1 | 0 |
| web | worker | /dashboard | 31 | 13 | 0 |
| web | worker | /follow-ups | 42 | 31 | 0 |
| web | worker | /profile | 7 | 4 | 0 |
| web | worker | /summary | 22 | 9 | 0 |
| web | worker | /visits | 27 | 7 | 0 |
| web | worker | /visits/new | 8 | 4 | 0 |
| web | worker | /visits/new (review step) | 8 | 28 | 0 |
| web | worker | /visits/{id} | 9 | 3 | 0 |
| web | worker | /visits/{id}/edit | 6 | 12 | 0 |

Largest untested groups: per-user controls on the admin page (role selects, activate/deactivate and assign buttons for every listed user), per-row controls beyond the first, phone tab-bar items on each page, and edit-form fields. Closing the gap needs a role-by-role Playwright suite that operates each control and asserts the database result. Evidence scripts: `evidence/ui-sweep.cjs`, `evidence/phone-links.cjs`.
