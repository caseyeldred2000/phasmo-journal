# Launch checklist

Everything Claude can do is done. These steps need your accounts and logins.
Do them in order; each takes a few minutes unless noted.

## Before anything
- [ ] Put a real support email in `src/lib/config.ts` (`SUPPORT_EMAIL`). Apple requires a working contact. Tell Claude the address and it'll update it.

## A. Website (≈15 minutes)
1. [ ] Create a free account at **expo.dev**.
2. [ ] On your Mac, in Terminal:
   ```bash
   cd phasmo-journal && git pull
   npx eas-cli@latest login
   npx eas-cli@latest init        # creates the Expo project, adds its id to app.json
   npx expo export --platform web
   npx eas-cli@latest deploy --prod
   ```
   When it asks for a subdomain, type `phasmo-journal`. Your site is then at `https://phasmo-journal.expo.app`.
3. [ ] Commit the change `eas init` made to app.json: `git commit -am "Link Expo project" && git push`.
4. [ ] Optional, auto-deploy on every push: expo.dev → your project → **GitHub** → connect `caseyeldred2000/phasmo-journal`. The workflow in `.eas/workflows/deploy-web.yml` then republishes the site whenever code is pushed.

## B. Squad (optional for 1.0, ≈15 minutes)
- [ ] Follow `docs/SQUAD_SETUP.md` (Supabase account, paste the SQL, two settings).
- [ ] In expo.dev → project → **Environment variables**, add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the **production** environment.
- Skip this and the app ships without the Squad tab. You can add it in an update.

## C. iPhone app (≈1 hour of clicking, then Apple's 1–2 day review)
1. [ ] **App Store Connect** (appstoreconnect.apple.com) → Apps → **+** → New App:
   - Platform iOS, name **Phasmo Journal**, language English (U.S.)
   - Bundle ID: **com.phasmojournal.app** (register it under Certificates, Identifiers & Profiles → Identifiers first, with **Sign in with Apple** checked)
   - SKU: `phasmo-journal`
2. [ ] Copy the app's **Apple ID** number (App Information → General) into `eas.json` → `ascAppId`, or send it to Claude.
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
