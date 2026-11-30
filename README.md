# ASHA Scribe

Voice-first visit records and follow-up tasks for ASHA (Accredited Social Health Activist) workers.

An ASHA worker describes a household visit in her own words, by voice or by typing. ASHA Scribe turns that
description into a structured visit record and suggested follow-up tasks, asks her to review and confirm
everything, then saves it and keeps track of what is due.

> **Speak → Transcribe → Extract → Review → Confirm → Save → Follow up → Track**

Built for the Scaler × Wispr Flow hackathon.

## What it is not

ASHA Scribe is a documentation and task-management assistant. It does **not** diagnose, recommend treatment,
prescribe medication or make clinical decisions. It records only what was said, marks every extracted detail as
*reported*, and saves nothing until a person has reviewed and confirmed it. It has no government approval or
integration.

**Use synthetic (made-up) data only.** This is a prototype. Do not enter real patient details.

## Features

| Area | What works |
| --- | --- |
| Sign-in | Sign-up, sign-in, sign-out, database-backed sessions, expired-session handling |
| Roles | ASHA worker, supervisor, administrator, enforced in the database by row level security |
| Voice | Browser speech recognition (English, Hindi, Kannada where the browser supports them), every error state, typing always available |
| Extraction | Patient name, visit type, visit date, reported facts and follow-ups with India-time dates |
| Review | Every field editable, original words kept, reported vs confirmed facts, ambiguous dates resolved by the person, explicit confirmation |
| Visits | Create, view, edit, delete (with confirmation), history with search and filters |
| Follow-ups | Created on save, to do / overdue / done, complete, reopen, edit, add, delete |
| Dashboards | Worker dashboard, daily summary, supervisor overview of assigned workers, admin user management |

Reminders are shown inside the app. ASHA Scribe does **not** send SMS, WhatsApp or push notifications.

## Tech stack

- Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4
- PostgreSQL 16 with `pgcrypto`, row level security on every table
- `pg` for database access, `zod` for validation
- Node's built-in test runner; Playwright for optional end-to-end tests

## Run with Docker (one command)

```bash
docker compose up --build
```

Then open http://localhost:3000 and sign in with a demo account below.

- No API keys and no `.env` file are needed. Every setting has a local default in `docker-compose.yml`;
  override any of them with a `.env` file (see `.env.example`).
- On first start the database container creates the roles, applies the migrations with row level security, and
  loads the synthetic demo data. To start fresh: `docker compose down -v`.
- Served over plain http from another machine? That works: compose sets `COOKIE_SECURE=false`. Set it to `true`
  when the app is behind https.

## Run it locally (without Docker)

### Prerequisites

- Node.js 22.18 or later (the tests run TypeScript directly)
- PostgreSQL 16 running locally, with permission to run `psql` as the `postgres` superuser (via `sudo`), and the
  `pgcrypto` extension available (it ships with the standard PostgreSQL packages)

### Steps

```bash
npm ci                 # install exact dependency versions
npm run db:setup       # create roles and database, generate .env.local, apply migrations
npm run db:seed        # load synthetic demo accounts and records
npm run build
npm run start          # http://localhost:3000
```

For development with hot reload, run `npm run dev` instead of `build` and `start`.

`db:setup` writes a random database password into `.env.local` (git-ignored). See `.env.example` for the
variables. To start over: `npm run db:reset && npm run db:seed`.

### Demo accounts (synthetic, for the demonstration only)

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin+clerk_test@example.com` | `demo-admin-pass` |
| Supervisor | `supervisor+clerk_test@example.com` | `demo-supervisor-pass` |
| ASHA worker (assigned) | `asha1+clerk_test@example.com` | `demo-worker-pass` |
| ASHA worker (assigned, Kannada) | `asha2+clerk_test@example.com` | `demo-worker-pass` |
| ASHA worker (not assigned) | `asha3+clerk_test@example.com` | `demo-worker-pass` |

These passwords are public. Never load the demo seed into a deployment that holds real data.

**Sign-in is handled by Clerk.** Set `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (see `.env.example`); without
them the app starts and shows "Clerk key not set". To put the demo accounts into your Clerk development instance
with these passwords, run `CLERK_SECRET_KEY=sk_test_… scripts/clerk-import.sh '%+clerk_test@example.com'`. On a
new device Clerk asks for an email code; `+clerk_test` addresses accept `424242` in development instances.

New sign-ups always become ASHA workers. Only an administrator can grant supervisor or administrator access.
There is no way to create the first administrator through the app; the seed does it with database superuser
rights.

## Tests

```bash
npm run test:unit         # 56 tests: extraction, dates, validation, due dates, review drafts
npm run test:integration  # 17 tests: row level security attacked directly as the app's database role
npm run test:e2e          # 2 tests: full worker journey and supervisor isolation in a real browser
npm run typecheck && npm run lint
```

- Integration tests need `db:setup` and `db:seed` (they use the demo administrator).
- End-to-end tests need a running app (`BASE_URL`, default `http://localhost:3000`) and Playwright:
  `npm i -D playwright && npx playwright install chromium`. They skip when Playwright is absent.

## How security works

Every protection is enforced in the database, not only hidden in the interface.

- **Two database roles.** `asha_owner` owns the schema. The app connects as `asha_app`, which has no
  `BYPASSRLS`, so row level security applies to every query the app makes.
- **The database decides who you are.** Each request sets the session token's hash, transaction-locally. Policies
  find the user from a valid, unexpired session of an active account. App code never passes a user id, so a bug
  cannot make one user act as another.
- **Row level security on every table.**
  - Workers see and change only their own visits and follow-ups.
  - Supervisors see only the workers an administrator assigned to them, read-only.
  - Administrators manage accounts and see counts, but no policy lets them read visit rows.
- **Sign-in is Clerk.** Clerk checks passwords, codes and new devices. The server verifies the Clerk session on
  every request, then the database maps it to an account and a session row, so row level security is unchanged.
  Roles and supervisor assignments live in the database, never in client claims. Existing users were imported
  with their bcrypt hashes (`scripts/clerk-import.sh`), so nobody had to reset a password.
- **No self-escalation.** Sign-up can only create an ASHA worker (`ALLOW_SELF_SIGNUP=false` makes it invite-only). Column grants stop users changing their own
  role. Admin functions check the caller inside the database and refuse changes to the caller's own account.
- **Sessions.** Clerk session tokens live for 60 seconds, so a revoked Clerk session stops working within a
  minute. Role changes and deactivation in ASHA Scribe take effect on the next request. The phone API accepts
  only `Authorization: Bearer` tokens, never cookies. Account deletion needs a sign-in within the last 10 minutes.
- **Validation.** Every input is validated on the server. Extraction output is checked against a strict schema
  before it is shown, and the save schema requires explicit confirmation.
- **Duplicate protection.** Each save carries a request id; the database's unique constraint makes a retried save
  a no-op.
- **Audit trail.** Database triggers log sign-ins and record changes with ids only, never patient details.
- **Headers.** The app cannot be framed, MIME sniffing is off, and the microphone is allowed for this site only.

## What is stored

See the in-app page `/privacy`. In short: accounts, visit records the worker confirmed, the transcript of what
was said or typed, follow-ups, and an id-only activity log. **Audio is never stored.** Workers can delete their
own visits; deleting a visit deletes its follow-ups.

## Project layout

```
db/migrations/        schema, row level security, auth and admin functions
db/seed/demo.sql      synthetic demonstration data
scripts/              database setup and seeding
src/proxy.ts          optimistic redirect for signed-out visitors (no authorization decisions)
src/lib/core/         pure logic: extraction, dates, validation, roles (unit tested)
src/lib/server/       database access, sessions, data access layer, queries
src/app/actions/      Server Actions (auth, visits, follow-ups, admin)
src/app/(app)/        signed-in screens
tests/                unit, integration, end-to-end
```

## Known limitations

- **Extraction is rule-based.** No AI provider key was available, so extraction uses tested rules behind the
  same strict schema an AI model would use. It works best in English. Hindi and Kannada cover common phrasings
  only. Anything not recognised is left for the person to fill in, never guessed.
- **Voice input depends on the browser.** Chrome, Edge and Safari support it; Firefox does not. Chrome sends
  audio to its own speech service to produce text. Hindi and Kannada recognition depends on the browser. Voice
  was checked in an automated browser without a microphone; a real spoken recording must be tried on a phone.
- **Online only.** There is no offline mode.
- **Not deployed to a public host.** It runs locally or with `docker compose up`.
- **Sign-in rate limiting is per server process.** Several server instances would need a shared store.
- **No script Content-Security-Policy yet**, only `frame-ancestors 'none'`.
- **Visit edits are logged, but not field by field.**

## Deploy to Render

`render.yaml` describes the whole deployment. No secret is stored in the repository.

1. In the Render Dashboard choose **New > Blueprint** and pick this repository (Render asks to connect GitHub).
2. Render creates:
   - `asha-db`: PostgreSQL 16 as a **private service** with a 5 GB disk. It is not reachable from the internet. Its
     passwords are generated by Render.
   - `asha-scribe`: the web app, built from `Dockerfile`.
3. Render asks for three values. Type them in Render only:
   - `INITIAL_ADMIN_EMAIL`: the first administrator. They sign in with Clerk using this email.
   - `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`: from the Clerk Dashboard, **API keys**.
4. After the first deploy, add the app's `onrender.com` address (or your domain) to Clerk's allowed origins, then
   sign in as the administrator.

The live site gets **no demo accounts** (`SEED_DEMO=false`), because their passwords are public. Both services use
paid Starter plans (the database needs a disk). Region: Singapore, the closest to India. For production sign-in,
create a Clerk production instance for your domain and use its keys.
