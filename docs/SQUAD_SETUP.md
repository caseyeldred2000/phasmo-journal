# Turning on Squad Sync (one-time setup, about 15 minutes)

Squad Sync (accounts, friend codes, live rooms) runs on **Supabase**, a hosted database with sign-in built in. The free plan is enough to start.

## 1. Create the Supabase project

1. Go to **supabase.com** and sign up (signing in with GitHub is easiest).
2. Click **New project**. Name it `phasmo-journal`, pick a strong database password (save it in your password manager), and choose the region closest to you (East US).
3. Wait about a minute for it to finish setting up.

## 2. Create the database tables

1. In the project, open **SQL Editor** → **New query**.
2. Open `supabase/migrations/0001_squad.sql` from this repo, copy everything, paste it in, and click **Run**.
3. It should say "Success. No rows returned." Running it again later is safe.

## 3. Turn on 6-digit email codes

The app signs people in with a code they type, which works the same on iPhone and the website.

Supabase only lets you edit the email templates after you add your own email sender, and its built-in sender only sends a couple of emails an hour. So do this first:

0. **Authentication** → **Emails** → **SMTP Settings**: turn on custom SMTP with a sender such as Gmail (with an app password), Brevo or Resend.

Then:

1. Go to **Authentication** → **Emails** (email templates).
2. Open the **Magic Link** template and make sure the body includes `{{ .Token }}`, for example:
   `Your Phasmo Journal code is {{ .Token }}`
3. Do the same for the **Confirm signup** template.
4. Save.

For launch, set up your own email sender under **Authentication → Emails → SMTP settings** (Supabase's built-in sender only allows a few emails per hour).

## 4. Turn on Sign in with Apple

1. Go to **Authentication** → **Sign In / Providers** → **Apple** and enable it.
2. In **Client IDs**, add the app's bundle ID: `com.phasmojournal.app`
3. Save. (The website uses email codes, so you don't need Apple's web "Services ID" yet.)
4. Sign in with Apple only works on a real iPhone build, not in the simulator or Expo Go.

## 5. Connect the app

1. Go to **Project Settings** → **API**.
2. In the repo folder on your Mac, copy `.env.example` to a new file named `.env`.
3. Paste the **Project URL** into `EXPO_PUBLIC_SUPABASE_URL` and the **publishable** key (`sb_publishable_…`, or the legacy anon key) into `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
4. Restart `npx expo start`. The Squad tab now shows the sign-in screen.

The anon key is meant to be inside the app. The database rules in the SQL file decide what each person can see and change. Never put the **secret** (`sb_secret_…`) or **service_role** key in the app.

## What the rules allow

- Everyone signed in gets a profile with a `PJ-XXXXXX` friend code.
- You can only see your own friendships.
- Only people in a room can see or change it. Changes go through one function, so two people ticking evidence at the same time don't overwrite each other.
- Only the host can end a room. Room codes and hosts can't be changed.

Tests for all of this: `npm run test:db`.

## Live project (set up Dec 3, 2026)

- Organization **Phasmo Journal** (Free), project **phasmo-journal**, East US.
- Project URL: `https://lhoxkmvjigatlhfwhrnq.supabase.co`
- Publishable key: `sb_publishable_4phKAiI-jUsu-NPDQ8mdKQ_-H_wHRBK` (public by design)
- Done: database SQL, Sign in with Apple (client ID `com.phasmojournal.app`).
- Still to do: custom SMTP + code templates (step 3).
