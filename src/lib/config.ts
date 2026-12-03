// App-wide settings that change per release. Fill these in before launch.

/** Where players and Apple reach you. Must be a real inbox before submitting. */
export const SUPPORT_EMAIL = 'REPLACE-WITH-YOUR-EMAIL@example.com';

/** Shown on the privacy policy. Update whenever the policy changes. */
export const POLICY_DATE = 'December 3, 2026';

export const APP_NAME = 'Phasmo Journal';

// Squad backend. Both values are public by design (the database rules decide
// what each player can do); a .env file can override them.
export const SUPABASE_URL = 'https://lhoxkmvjigatlhfwhrnq.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_4phKAiI-jUsu-NPDQ8mdKQ_-H_wHRBK';

// Flip to true once a custom email sender (SMTP) and the code templates are set
// up in Supabase (docs/SQUAD_SETUP.md, step 3). Until then email codes are hidden.
export const EMAIL_CODES_READY = false;
