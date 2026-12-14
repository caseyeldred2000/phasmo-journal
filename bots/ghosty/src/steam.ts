// Phasmophobia patch notes from Steam's public news feed (no key needed).
export const PHASMO_APP_ID = 739630;
export const STEAM_NEWS_URL =
  `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${PHASMO_APP_ID}&count=5&maxlength=0&feeds=steam_community_announcements`;

export type SteamItem = { gid: string; title: string; url: string; date: number; contents: string };

/** Turns Steam's BBCode/HTML into a short plain teaser. */
export function teaser(contents: string, max = 160): string {
  const text = contents
    .replace(/\{STEAM_CLAN_IMAGE\}\S*/g, ' ')
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, ' ')
    .replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

export const AI_FOOTER = 'Phasmophobia update · summary by Ghosty';

/** `summary` is Ghosty's own write-up; without one it falls back to a one-line teaser. */
export function steamEmbed(item: SteamItem, summary?: string | null) {
  const body = summary?.trim() || teaser(item.contents);
  return {
    color: 0x39ff14,
    title: `👻 ${item.title}`.slice(0, 256),
    url: item.url,
    description: `${body}\n\n-# [Full patch notes on Steam](${item.url})`.slice(0, 4000),
    timestamp: new Date(item.date * 1000).toISOString(),
    footer: { text: summary ? AI_FOOTER : 'Phasmophobia update · via Steam' },
  };
}

/** Plain text of the notes, for the summarizer. */
export function plainNotes(contents: string): string {
  return contents
    .replace(/\{STEAM_CLAN_IMAGE\}\S*/g, ' ')
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, ' ')
    .replace(/\[\*\]/g, '\n- ')
    .replace(/\[\/?h[1-6]\]/gi, '\n')
    .replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim()
    .slice(0, 30000);
}

const SUMMARY_PROMPT = `You write patch-note summaries for a Phasmophobia fan Discord server (adults, casual tone, no corny hype).
Summarize the official patch notes below in YOUR OWN WORDS. Never copy sentences from them.
Format for Discord:
- Start with one short line saying what kind of update it is.
- Then 4 to 10 bullets, most important first (new ghosts, maps, gameplay or ghost behavior changes, big fixes). Each bullet starts with a fitting emoji and is one short sentence.
- Group tiny fixes into one bullet like "🛠️ Plus a pile of bug fixes".
- Under 900 characters total. No headings, no links, no @mentions.`;

/** Asks Claude for Ghosty's own summary. Returns null if there's no API key or it fails. */
export async function summarize(item: SteamItem, apiKey?: string, model = 'claude-haiku-5-5'): Promise<string | null> {
  if (!apiKey) { console.log('No ANTHROPIC_API_KEY: posting a teaser instead of a summary'); return null; }
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        model,
        max_tokens: 4000,
        system: SUMMARY_PROMPT,
        messages: [{ role: 'user', content: `Title: ${item.title}\n\nPatch notes:\n${plainNotes(item.contents)}` }],
      }),
    });
    if (!res.ok) { console.error('Summary failed:', res.status, (await res.text()).slice(0, 300)); return null; }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = data.content?.filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    if (!text) console.error('Summary came back empty:', JSON.stringify(data).slice(0, 300));
    return text ? text.slice(0, 1500) : null;
  } catch (e) {
    console.error('Summary failed:', e);
    return null;
  }
}

export async function fetchSteamNews(): Promise<SteamItem[]> {
  const res = await fetch(STEAM_NEWS_URL);
  if (!res.ok) throw new Error(`Steam news ${res.status}`);
  const data = (await res.json()) as { appnews?: { newsitems?: SteamItem[] } };
  return (data.appnews?.newsitems ?? []).sort((a, b) => a.date - b.date);
}
