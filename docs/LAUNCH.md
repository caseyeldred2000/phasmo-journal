# Launch checklist

Everything Claude can do is done. These steps need your accounts and logins.
Do them in order; each takes a few minutes unless noted.

## Before anything
- [x] Support email set: casey@awkrdgaming.com (`src/lib/config.ts`).

## A. Website — DONE (Dec 3, 2026)
- [x] Live at **https://phasmo-journal.vercel.app** (Vercel, free Hobby plan, signed in with GitHub).
- [x] Every push to `main` on GitHub republishes the site automatically (settings in `vercel.json`).
- Optional later: your own domain (Vercel → project → Settings → Domains, about $12/year for the domain).

## B. Squad — LIVE (Dec 3, 2026)
- [x] Supabase project set up (database, Sign in with Apple, guest sign-in). Details in `docs/SQUAD_SETUP.md`.
- [x] Tested on the live site: guest sign-in, friend code, room, live evidence, end room, delete account.
- [ ] Optional: email codes need a custom email sender (SQUAD_SETUP step 3), then set `EMAIL_CODES_READY = true` in `src/lib/config.ts`.

## C. iPhone app (≈1 hour of clicking, then Apple's 1–2 day review)
1. [x] **App Store Connect** (done Dec 7: App ID com.phasmojournal.app with Sign in with Apple; app record 6844177331) (appstoreconnect.apple.com) → Apps → **+** → New App:
   - Platform iOS, name **Phasmo Journal**, language English (U.S.)
   - Bundle ID: **com.phasmojournal.app** (register it under Certificates, Identifiers & Profiles → Identifiers first, with **Sign in with Apple** checked)
   - SKU: `phasmo-journal`
2. [x] Copy the app's **Apple ID** number (App Information → General) into `eas.json` → `ascAppId`, or send it to Claude.
3. [ ] On your Mac:
   ```bash
   npx eas-cli@latest build --platform ios --profile production
   ```
   Sign in with your Apple Developer account when asked and let Expo create the certificates. The build runs in Expo's cloud (≈15–20 min).
4. [ ] Send it to TestFlight:
   ```bash
   npx eas-cli@latest submit --platform ios --latest
   ```
5. [ ] In App Store Connect → **TestFlight**, add yourself and your admin as testers. Install **TestFlight** on your iPhones and test for a few days. Try Sign in with Apple and Delete my account.
6. [ ] Fill in the listing from `docs/APP_STORE_LISTING.md`: description, keywords, screenshots, URLs, age rating, App Privacy.
7. [ ] Pick the TestFlight build on the version page → **Add for Review** → **Submit**.

## D. Google Play (later)
- [ ] $25 Google Play developer account.
- [ ] Line up **12 testers** who stay opted in to a closed test for **14 days straight**. Required for new personal accounts before going public.
- [ ] Build with `npx eas-cli@latest build --platform android --profile production`.

## Costs
| Item | Cost |
|---|---|
| Apple Developer | $99/year (you have it) |
| Expo (website + builds) | Free to start: 15 iOS builds, 100k site visits/month |
| Own domain on Expo hosting | Expo Starter $19/month + domain ≈$12/year |
| Supabase (Squad) | Free plan to start |
| Google Play | $25 once |
