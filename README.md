# Replix AI mobile app

Expo (SDK 58) + Expo Router app. The UI and business logic come from `sufyannbaig/Replix-AI-App` (`mobile-api-layer`);
the project layout, session handling and API client come from `HyderDeve/Replix-AI-App` (`feature/api-linkup`), and
everything that touches the server goes to the **Replix FastAPI backend** (`HyderDeve/Replix-Backend`).

## Run it

```bash
cp .env.example .env        # set EXPO_PUBLIC_API_URL to your FastAPI server
bun install                 # or npm install
npx expo start --clear      # first start after the NativeWind setup: clear the Metro cache
```

Backend `.env`: add the phone's address to `ALLOWED_HOSTS` and set the Stripe return URLs to `replixaiapp://billing/success`
and `replixaiapp://billing/cancel` (the app's scheme in `app.json` is `replixaiapp`).

Styling: StyleSheet plus NativeWind v5 (Tailwind 4). Utilities live in `global.css`, imported once in `app/_layout.tsx`.
Run `npm run typecheck` and `npx expo lint` after `bun install`.

## Layout

```
app/          Routes (Expo Router). (tabs)/, onboarding/, paywall/, account/, brand/, create/, library/, ...
components/   Shared UI (ui.tsx, states.tsx, pickers, gensheet, ...) and ApiSync (loads live data into the store)
hooks/        useSession (login/session), useStore (app state), usePlans, useProfile, useJob, useGenerate
lib/api/      FastAPI client: client.ts, auth.ts, plans.ts, upload.ts, brandKit.ts, preferences.ts, about.ts,
              live.ts (the adapter the screens use), types.ts (the `Api` shape), config.ts (live/mock per area)
lib/          Business logic: jobreq.ts, tools.ts, notify.ts, purchases.ts (Stripe), compliance/
constants/    theme, data (sample data + prices fallback), catalog, links
assets/       Images, icons, video
```

Screens never call the endpoint modules directly. They use the store, and the store/`ApiSync` use `lib/api/live.ts`.

## What talks to FastAPI

| App feature | Endpoints |
| --- | --- |
| Sign up / log in / session | `POST /auth/signup`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `GET /auth/me`, verification + password reset |
| Plan, credits | `GET /plans/current` (balance, plan, renewal) |
| Paywall, Your plan, Get credits | `GET /plans/`, `GET /plans/credit-packs`, `POST /plans/select/{slug}`, `POST /plans/credit-packs/{credits}`, `POST /plans/portal` (Stripe in the in-app browser) |
| Brand kit tab and sheets | `GET /brand-kit/all`, `POST /brand-kit/`, `POST /brand-kit/extract`, `PATCH /brand-kit/`, `PATCH /brand-kit/{id}/activate`, `DELETE /brand-kit/` |
| Adding a product photo | `POST /upload/pick-image`, `POST /upload/analyze` (the AI fills in the product name and description) |
| Preferences, Privacy settings, Notifications | `/preferences/*` |
| FAQs, Terms | `GET /about/help`, `GET /about/terms` |
| Delete account | `DELETE /preferences/account` |

## What still runs on sample data

FastAPI has no routes yet for these, so they run on the built-in sample logic (the screens, credit costs and flows
are Sufyan's) and are marked "mock" in `lib/api/config.ts`:

- **Making photos / ads / videos** (`jobs`) and the **library**: generation is simulated on the phone. Sample jobs
  spend credits on the phone only; the server balance is read again the next time the app comes to the front.
- **Templates** (static list) and the **Shopify import** screens.
- **Renaming the account**: kept on the phone (no `PATCH /auth/me`). **Reports** and **per-type notification
  switches** are also kept on the phone (the master switch is `PATCH /preferences/notifications`).
- **Apple / Google sign-in**: the backend only has email + password, so those buttons show only in review mode.

When FastAPI gets generation routes, `jobs.*` and `library.*` in `lib/api/live.ts` are the only things to fill in
(they already throw `NotReadyError`), then flip the area to `live`.

## Switching parts between live and sample data

`EXPO_PUBLIC_API_MODE` in `.env`: `all-mock` (no server needed, review mode), `all-live`, or a list such as
`brand:mock,credits:mock`. In development, the small toggle in the app does the same per area.
