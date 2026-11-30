# IP and network test report

## Approved scope

**No staging domain, staging IP addresses or cloud account were provided.** Under the brief's rules, no DNS lookups, port scans, origin checks or external network tests were run against any host. Everything below is either configuration review or tests against `localhost`.

| Test | Result |
|---|---|
| DNS / A / AAAA / CNAME inventory | NOT TESTED (no authorised domain) |
| Port and service scan (nmap) | NOT TESTED (no authorised IP; nmap not run) |
| Origin protection / CDN bypass | NOT TESTED |
| TLS certificate, HTTPS redirect, HSTS | NOT TESTED on a host; HSTS absent from app (F-04, set at proxy) |
| IPv6 | NOT TESTED |
| Firewall / security groups | NOT TESTED |

## Configuration review (PASS unless noted)

- **Database:** the `db` service publishes no port in `docker-compose.yml` and is reachable only on the compose network. Local Postgres listens on localhost.
- **App:** published only on 3000. It runs as the non-root `node` user, with no debug server or admin port.
- **Cookies:** `HttpOnly`, `SameSite=Lax`; `Secure` controlled by `COOKIE_SECURE` (default true in production builds; compose default false for local HTTP). Must be `true` behind TLS.
- **CORS:** allow-list via `API_CORS_ORIGINS`; a foreign origin receives no `Access-Control-Allow-Origin` (tested).
- **Headers:** `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: same-origin`, restrictive `Permissions-Policy`, no `X-Powered-By`. CSP has no `script-src` (F-03).

## Proxy-header trust (tested locally)

| Case | Result |
|---|---|
| `TRUST_PROXY` unset: rotating `X-Forwarded-For` does not create new rate-limit buckets | PASS (unit tests; all clients share one capped key) |
| `TRUST_PROXY=true`: only the right-most hop is used; left-most spoofed values are ignored | PASS (unit test) |
| 25 sprays with distinct spoofed XFF values | PASS: blocked by the shared device cap |
| Same account, two "devices": attacker blocked, owner still signs in | PASS |
| Two app instances share counters | PASS after fix (F-02) |

**Requirement for deployment:** set `TRUST_PROXY=true` only when your own proxy overwrites or appends `X-Forwarded-For`, and make the app reachable only through that proxy. Otherwise the per-device limits fall back to one shared bucket (safe, but coarser).

## Rate-limit rules (shared in PostgreSQL)

| Key | Limit / 15 min |
|---|---|
| Account + device | 5 |
| Account (any device) | 30 |
| Device | 20 (300 when no trusted proxy) |
| Sign-up per device | 20 (100 when no trusted proxy) |

No OTP, password reset or invitation endpoints exist to limit. Trial-abuse IP tests: NOT TESTED (no trials, see TRIAL_ABUSE_PREVENTION_REPORT).

## To run once staging exists

`nmap -sV -T2 --top-ports 1000 <host>`; confirm only 443 (and 80 → 443) are open; confirm 5432 is closed; direct-origin request must be refused; repeat all rate-limit tests from two approved source IPs over IPv4 and IPv6; check TLS with `testssl.sh`.
