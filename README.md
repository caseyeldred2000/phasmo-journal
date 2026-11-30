# Phasmo Journal

An unofficial companion app for Phasmophobia: a journal-style evidence tracker, all 30 ghost pages with hard tests, equipment, cursed objects, maps, and a Learning mode for new players. Runs on iPhone and the web from one Expo codebase.

Not affiliated with Kinetic Games. Game data is for v0.20 (Resonance).

## Run it

```bash
npm install
npx expo start        # then press i for the iOS simulator, or w for the website
npm test              # evidence-filter and data tests
npm run build:web     # static website in dist/
```

## Where things live

- `src/app/` – screens (Expo Router): Evidence, Ghosts, Ghost page, Gear, Learn
- `src/data/` – ghosts, evidence, equipment, cursed objects, maps, Learning mode text
- `src/lib/filter.ts` – which ghosts are still possible (hidden evidence, Mimic orbs, guaranteed evidence)

## Next up

Accounts (Sign in with Apple + email), friend codes, live Squad rooms, Journal Scan, original ghost art.
