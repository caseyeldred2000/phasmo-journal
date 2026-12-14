// App-wide settings that change per release. Fill these in before launch.

/** Where players and Apple reach you. Must be a real inbox before submitting. */
export const SUPPORT_EMAIL = 'casey@awkrdgaming.com';

/** Shown on the privacy policy. Update whenever the policy changes. */
export const POLICY_DATE = 'December 11, 2026';

export const APP_NAME = 'Phasmo Journal';

/** The studio behind the app. */
export const STUDIO = 'AWKRD GAMING';
export const STUDIO_URL = 'https://awkrdgaming.com';
// The Phasmophobia community Discord (18+). AWKRD GAMING itself has no Discord; each game community gets its own.
export const DISCORD_URL = 'https://discord.gg/qbQ8GRJsK9';
/** The game's official community server (linked from kineticgames.co.uk). */
export const PHASMO_DISCORD_URL = 'https://discord.com/invite/phasmophobia';

/** The public website. Change this once the custom domain is live. */
export const SITE_URL = 'https://phasmo-journal.vercel.app';

/** The App Store listing (app id 6844177331). */
export const APP_STORE_URL = 'https://apps.apple.com/app/id6844177331';

/** Flip to true once Apple approves the app, so the website links to the App Store. */
export const APP_STORE_LIVE = true;

// Squad backend. Both values are public by design (the database rules decide
// what each player can do); a .env file can override them.
export const SUPABASE_URL = 'https://lhoxkmvjigatlhfwhrnq.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_4phKAiI-jUsu-NPDQ8mdKQ_-H_wHRBK';

// Flip to true once a custom email sender (SMTP) and the code templates are set
// up in Supabase (docs/SQUAD_SETUP.md, step 3). Until then email codes are hidden.
export const EMAIL_CODES_READY = false;
