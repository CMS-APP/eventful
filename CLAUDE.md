# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

Eventful is an events-planning / photo-booth app, split into three independently-deployed projects sharing one Firebase backend:

- `mobile/` — React Native (Expo) app for iOS/Android. The primary product.
- `web/` — Next.js 15 (App Router) site: marketing account pages, admin stats dashboard, subscription API routes.
- `backend/` — Firebase Cloud Functions (Python) plus Firebase Hosting acting as an API gateway.

There is no shared root `package.json`; each of the three projects has its own dependencies and must be worked on from within its own directory (`cd mobile`, `cd web`, `cd backend/python`, etc).

## Commands

### Running everything locally

```bash
./run_server.sh               # backend emulator (:5050) + web (:3000) in background, Metro in foreground
./run_server.sh --no-mobile   # backend + web only
```

Dev builds of web call the backend at `http://localhost:5050` (`web/src/lib/backendUrl.ts`); mobile dev builds use the Metro host's address on port 5050 (`mobile/src/services/firebase/backend.ts`), so physical devices reach the Mac's emulator over Wi-Fi (the hosting emulator listens on `0.0.0.0`). Backend calls fail unless the emulator (`backend/emulate.sh`) is running. The emulator runs functions locally against **production** Firestore/Auth. Background logs go to `.dev-logs/`, and Ctrl+C stops everything.

### Mobile (`mobile/`)

```bash
npx expo start           # start Metro dev server (npm run start)
npx expo run:ios         # build & run native iOS
npx expo run:android     # build & run native Android
npm run lint             # expo lint
npx eslint . --fix       # fix lint issues
npx prettier --write .   # format
npx expo-doctor          # validate Expo config/deps
```

Before installing a native dependency or changing native config, run `expo prebuild`. All build/deploy flows go through `bash ./scripts/build.sh` (interactive menu, or pass args). Development builds (needed to test native modules like Firebase/RevenueCat on-device) are produced by `bash ./scripts/build.sh dev ios|android|both` (output to `build/dev/`), or `bash ./scripts/build.sh sim ios|android` to build and launch on a simulator with Metro attached. iOS `buildNumber` and Android `versionCode` are kept identical. Version/build-number bumps and store uploads go through `bash ./scripts/build.sh deploy [ios|android|both]` — run only when merging to main, not per-commit.

There are no automated end-to-end tests for mobile; flows are tested manually on device.

Do not commit `.expo`, `.vscode`, `dist`, `builds`, `.env`, or `scripts/keys` (already gitignored).

### Web (`web/`)

```bash
npm run dev          # next dev on :3000
npm run dev:turbo    # next dev --turbopack
npm run dev:clean    # kill stale dev servers on 3000/3001, clear .next, restart
npm run build
npm run lint
```

No test runner is configured for `web/`.

### Backend (`backend/`)

One Python Cloud Functions codebase (`backend/python/`), plus a Hosting rewrite layer that fronts it:

```bash
cd backend
npm run deploy            # functions:python + hosting + firestore:rules + firestore:indexes
npm run deploy:python
npm run deploy:hosting
npm run deploy:rules
npm run deploy:indexes    # firestore.indexes.json
firebase deploy --only storage   # Storage rules (not part of npm run deploy)
./dev.sh                  # local IPython shell against PRODUCTION Firebase — real writes, be careful
```

Python functions (`backend/python/`) use `firebase_functions`, runtime `python314`. `main.py` re-exports handlers from `src/functions/{http,firestore,scheduled}_handlers.py`, which delegate to plain functions in `src/services/<domain>.py`, with Firestore/integration logic in `src/sdk/`. Lint with `venv/bin/ruff check src` from `backend/python`. One-off maintenance scripts live in `backend/python/scripts/` (excluded from deploys).

`./dev.sh` connects to **production** Firebase for interactive debugging.

## Architecture

### API gateway / migration pattern (important — read before touching backend routes)

Public clients call `api.eventfulapp.com/<path>`, never Cloud Functions URLs directly. `backend/firebase.json` `hosting.rewrites` maps each path to a specific function (`functionId` + `region`). When adding a new HTTP endpoint, add the handler, export it in `main.py`, and add a corresponding hosting rewrite, then verify the endpoint end-to-end afterwards, because lint won't catch runtime errors.

HTTP handlers use the `@endpoint` decorator (`src/utils/endpoints.py`), which checks the request method and optionally App Check (`app_check=True`), sign-in (`auth=True`, or `auth="optional"`) and admin (`admin=True`), then passes the parsed body (and the caller's uid when `auth` is set) to the handler:

```python
@endpoint("POST", app_check=True, auth=True)
def handle_send_invite_request(body, hostId):
    ...
```

Firestore access goes through the helpers in `src/sdk/firebase/firestore.py` (`get(*path)`, `doc(*path)`, `query(collection, **filters)`, `collection(name)`). Secrets are declared as `SecretParam`s in `src/config.py` and passed explicitly into handlers.

### Mobile app structure

Feature-first under `mobile/src/features/<feature>/{screens,components,hooks,...}` (e.g. `auth`, `events`, `photo-booth`, `calendar`, `contacts`, `invite`, `onboarding`, `profile`, `settings`). Cross-feature code lives in:

- `src/services/firebase/` — one file per domain (`auth.ts`, `event.ts`, `invite.ts`, `user.ts`, `storage.ts`, `listeners.ts`, `notifications.ts`, `inspiration.ts`) — all direct Firestore/Auth/Storage access should go through these, not ad hoc calls in components. `backend.ts` holds the calls to the backend HTTP gateway.
- `src/services/api/` — generic Firestore document helpers (`create.ts`, `get.ts`, `update.ts`, `delete.ts`) and collection names (`constants.ts`), used by the `services/firebase/` files.
- `src/store/` — Redux Toolkit (currently just `UserSlice.ts`).
- `src/app/context/` — app-wide React context providers (loading/boot, toast, alert modal, network, payments/RevenueCat, photo-booth upload, error) composed in `AppProvider.tsx`.
- `src/app/init/` — startup and third-party SDK setup (Firebase, Sentry, RevenueCat in `store.ts`, Google sign-in, notifications, data migrations).

Path alias `@/*` → `src/*` (configured in both `tsconfig.json` and `babel.config.cts` via `module-resolver`). Import order is enforced by `@trivago/prettier-plugin-sort-imports` per the root `.prettierrc.json` (react → react-native → @react-navigation → @expo/expo → `@/*` → relative).

Native config (bundle IDs, permissions, plugins, fonts, Firebase config files) is centralized in `mobile/app.config.ts`, not `app.json`. Firebase is configured via `GoogleService-Info.plist` / `google-services.json` at the mobile root.

### Web app structure

Next.js App Router with route groups under `web/src/app/`:

- `(public)/(shell)` — public pages with the shared header: `event-response/[eventId]` (RSVP via share link), `gallery/[galleryId]`, `privacy`, `terms`.
- `(public)/(headerless)` — `privacy-headerless`, `terms-headerless` (embedded in the mobile app's WebView).
- `(account)/` — account area: sign in at `/` (`page.tsx`), `account/`, `admin/` admin dashboard (Stats, Feedback and Tools tabs), `forgot-password/`, `reset-password/`, `verify-email/`.

There are no API route handlers; the web app has no server-side Firebase Admin. Firebase client access goes through `src/services/firebase/` (`firebase.ts`, `user.ts`, `oauth.ts`, `firebaseFunctions.ts`), and the admin stats are fetched from the backend gateway via `src/lib/analytics.ts`, `retention.ts` and `subscriptions.ts`, with dashboard components in `src/features/admin/`. Translations live in `src/lib/i18n/`: `src/middleware.ts` picks the language (`?lang=`, cookie, then `Accept-Language`) and the root layout renders with it. `next.config.ts` only redirects the legacy `/about/privacy*` paths.

## Cross-cutting notes

- All three apps talk to the **same** Firebase project (`eventful-23690`); there's no per-app staging project, so backend changes affect mobile and web simultaneously. `./dev.sh`'s IPython shell hits production data directly.
- CORS for all backend HTTP functions allows exactly `https://app.eventfulapp.com` and `http://localhost:3000` (`CORS` in `backend/python/src/config.py`) — add an origin there when a new website needs to call the backend. The mobile app isn't affected by CORS.
- `backend/.agents/skills/` contains Firebase-specific Claude skills (auth, Firestore, security rules, hosting, Crashlytics, Remote Config, Data Connect, App Hosting) — consult these for Firebase-specific implementation details before improvising.
