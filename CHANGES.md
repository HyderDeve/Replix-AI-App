# What changed in this drop

Base: `HyderDeve/Replix-AI-App` @ `feature/api-linkup`. UI and logic: `sufyannbaig/Replix-AI-App` @ `mobile-api-layer`.

## Structure
- Sufyan's `src/` was split into Hyder's folders: screens to `app/`, shared UI to `components/`, state and hooks to
  `hooks/`, business logic to `lib/`, theme/data to `constants/`. All imports were rewritten to the `@/` alias.
- Hyder's old screens and components (tabs, auth, brand-kit, help, pricing, ...) were replaced by Sufyan's screens.
  Hyder's API layer (`lib/api/*`) and `useSession` were kept and extended.
- NativeWind/Tailwind were removed (the new UI uses StyleSheet). Metro config is the Expo default.
- Removed: Supabase, RevenueCat, Apple/Google sign-in, expo-dev-client, native Stripe SDK, push-token registration
  (everything that belonged to the Node/Supabase backend). Stripe now runs through the backend's checkout URLs.

## New / rewritten
- `lib/api/live.ts` (+ `types.ts`, `config.ts`): the adapter between the screens and FastAPI.
- `app/paywall/email.tsx`: email + password sign-up/login with a "check your email" step (replaces the 6-digit code).
- `app/paywall/index.tsx`, `app/credits.tsx`, `app/account/plan.tsx`, `lib/purchases.ts`: backend plans and credit packs, Stripe checkout and billing portal.
- `app/(tabs)/brand.tsx` and `app/brand/*`: real brand kit (scan website, colours, fonts, voice, audience, switch).
- `app/account/preferences.tsx`, `privacy.tsx`, `terms.tsx`, `faq.tsx`: new screens for the preferences and about endpoints.
- `hooks/useStore.tsx`: products kept on the phone and named by the AI after upload; sign-out goes through the session.
- `app.json`: URL scheme is `replix` to match the backend's Stripe return URLs.
