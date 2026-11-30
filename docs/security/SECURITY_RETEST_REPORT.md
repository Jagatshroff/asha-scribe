# Security retest report

Every fix was retested by repeating the original attack against a fresh production build, then running the full suites.

| Finding | Original attack | Before fix | After fix |
|---|---|---|---|
| F-01 | Sign in at `/login?next=/\evil.example/phish` | Browser navigated to `http://evil.example/phish` | Landed on `/dashboard`; no external navigation |
| F-02 | 7 wrong passwords per instance, two instances, same account and device | 5 + 5 = 10 guesses allowed | 4 + 1 = 5 in total, then 429 on both; owner on another device: 200 |
| F-08 | Catalog check of `proconfig` | `NONE` | `search_path=public, extensions, pg_temp` |
| UI-A11Y-01 | Read the accessibility tree on the phone review screen | "(tabs), back" | "Home, back" |

## Full suite after all fixes

| Suite | Result |
|---|---|
| `scripts/verify.sh` (type check, lint, unit tests) | PASS |
| Unit tests | 64/64 PASS |
| Integration tests as `asha_app` | 23/23 PASS |
| Web end-to-end and API (`tests/e2e`) | 8/8 PASS |
| Browser authorisation suite (W-01…W-10) | 10/10 PASS |
| Phone journey + entry flow | 14/14 + 9/9 PASS |
| Phone links tapped (all occurrences) | 70/70 PASS |

No fix was declared done without the original attack failing afterwards.
