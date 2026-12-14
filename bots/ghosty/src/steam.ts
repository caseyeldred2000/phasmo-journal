// Phasmophobia patch notes from Steam's public news feed (no key needed).
export const PHASMO_APP_ID = 739630;
export const STEAM_NEWS_URL =
  `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${PHASMO_APP_ID}&count=5&maxlength=400&feeds=steam_community_announcements`;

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

export function steamEmbed(item: SteamItem) {
  const summary = teaser(item.contents);
  return {
    color: 0x39ff14,
    title: `📢 ${item.title}`.slice(0, 256),
    url: item.url,
    description: `${summary ? summary + '\n\n' : ''}[Read the full patch notes on Steam](${item.url})`,
    timestamp: new Date(item.date * 1000).toISOString(),
    footer: { text: 'Phasmophobia update · via Steam' },
  };
}

export async function fetchSteamNews(): Promise<SteamItem[]> {
  const res = await fetch(STEAM_NEWS_URL);
  if (!res.ok) throw new Error(`Steam news ${res.status}`);
  const data = (await res.json()) as { appnews?: { newsitems?: SteamItem[] } };
  return (data.appnews?.newsitems ?? []).sort((a, b) => a.date - b.date);
}
