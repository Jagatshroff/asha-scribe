# ASHA Scribe phone app (Expo)

The ASHA worker's daily screens on Android and iOS: home, record a visit,
review and save, visits, follow-ups. Supervisors and administrators use the
web app. The phone app talks to the same server through `/api/v1`, with a
bearer token kept in the phone's secure storage.

## Run

1. Start the server (from the repo root): `docker compose up`.
2. `cd mobile && npm install`
3. `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_… EXPO_PUBLIC_API_URL=http://<your-computer-ip>:3000 npx expo start`
   (same Clerk app as the server; without the key the app opens and says it is missing)
4. Open in Expo Go and sign in with a demo worker, for example
   `asha1+clerk_test@example.com` / `demo-worker-pass`. The server address can
   also be changed on the sign-in screen.

To try it in a browser, add the web origin to the server's
`API_CORS_ORIGINS` (for example `http://localhost:8081`) and run
`npx expo start --web`.

## Voice

Expo Go cannot run in-app speech recognition, so the Record screen uses the
phone keyboard's microphone (dictation). The app cannot tell dictation from
typing, so visits are recorded with input method "text".

## Checks

- `npm run typecheck`
- Browser journey (needs the server and a web build on port 8081):
  `NODE_PATH=$(npm root -g) node e2e/journey.cjs <screenshot-dir>`
