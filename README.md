# Phasmo Journal

An unofficial companion app for Phasmophobia: a journal-style evidence tracker, all 30 ghost pages with hard tests, equipment, cursed objects, maps, and a Learning mode for new players. Runs on iPhone and the web from one Expo codebase.

Not affiliated with Kinetic Games. Game data is for v0.20 (Resonance).

## Run it

```bash
npm install
npx expo start        # then press i for the iOS simulator, or w for the website
npm test              # evidence-filter and data tests
npm run test:db       # Squad database rules, on a local Postgres
npm run build:web     # static website in dist/
```

## Where things live

- `src/app/` – screens (Expo Router): Evidence, Ghosts, Ghost page, Gear, Learn
- `src/data/` – ghosts, evidence, equipment, cursed objects, maps, Learning mode text
- `src/lib/filter.ts` – which ghosts are still possible (hidden evidence, Mimic orbs, guaranteed evidence)

## Squad Sync

Accounts (Sign in with Apple + email codes), friend codes and live rooms run on Supabase.
One-time setup: [docs/SQUAD_SETUP.md](docs/SQUAD_SETUP.md). Without it, everything else still works offline.

- `supabase/migrations/0001_squad.sql` – tables, security rules, friend/room functions
- `src/app/squad.tsx` – sign-in, friend code, friends, create/join room
- `src/app/room/[code].tsx` – live shared journal, hunt counter, smudge timer, activity

## Next up

Journal Scan (photo of the in-game journal marks evidence), original ghost art, App Store build.
