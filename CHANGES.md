# What changed in this drop

Base: `HyderDeve/Replix-AI-App` @ `feature/api-linkup`. UI and logic: `sufyannbaig/Replix-AI-App` @ `mobile-api-layer`.

## Structure
- Sufyan's `src/` was split into Hyder's folders: screens to `app/`, shared UI to `components/`, state and hooks to
  `hooks/`, business logic to `lib/`, theme/data to `constants/`. All imports were rewritten to the `@/` alias.
- Hyder's old screens and components (tabs, auth, brand-kit, help, pricing, ...) were replaced by Sufyan's screens.
  Hyder's API layer (`lib/api/*`) and `useSession` were kept and extended.
- NativeWind v5 / Tailwind 4 stay: `components/ReportLink.tsx` and `components/onb.tsx` use classes from `global.css`.
- Removed: Supabase, RevenueCat, Apple/Google sign-in, expo-dev-client, native Stripe SDK, push-token registration
  (everything that belonged to the Node/Supabase backend). Stripe now runs through the backend's checkout URLs.

## New / rewritten
- `lib/api/live.ts` (+ `types.ts`, `config.ts`): the adapter between the screens and FastAPI.
- `app/paywall/email.tsx`: email + password sign-up/login with a "check your email" step (replaces the 6-digit code).
- `app/paywall/index.tsx`, `app/credits.tsx`, `app/account/plan.tsx`, `lib/purchases.ts`: backend plans and credit packs, Stripe checkout and billing portal.
- `app/(tabs)/brand.tsx` and `app/brand/*`: real brand kit (scan website, colours, fonts, voice, audience, switch).
- `app/account/preferences.tsx`, `privacy.tsx`, `terms.tsx`, `faq.tsx`: new screens for the preferences and about endpoints.
- `hooks/useStore.tsx`: products kept on the phone and named by the AI after upload; sign-out goes through the session.
- `app.json`: the URL scheme stays `replixaiapp`, so the backend's Stripe return URLs must be `replixaiapp://billing/success` and `replixaiapp://billing/cancel`.

## Verification pass (on top of the branch's latest commit)
- Wired NativeWind v5 RC0 (nativewind 5.0.0-rc.0 + react-native-css 3.1.0-rc.0, Tailwind 4.1.12): `metro.config.js` uses `withNativewind`, `app/_layout.tsx` imports `@/global.css`, `package.json` lists the packages and pins `lightningcss` 1.30.1. Run `bun install`, then `npx expo start --clear`.
- Removed 34 files that no screen of the new UI reaches: the old tabs (dashboard, pricing, settings, upload), `(auth)`, `(brand-kit)`, root help/privacy/terms, and the components, hooks and constants only they used. `global.css`, `postcss.config.mjs`, `nativewind-env.d.ts` and `type.d.ts` are kept.
- Still on sample data: `jobs`, `library`, `templates`, `products`, `reports` and the profile rename in `lib/api/live.ts`.
