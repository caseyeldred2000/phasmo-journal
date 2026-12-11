import { CURSED_ITEMS } from '../data/cursed';
import { EVIDENCE } from '../data/evidence';
import { MAPS, TOOLS } from '../data/gear';
import { GHOSTS } from '../data/ghosts';
import { GLOSSARY } from '../data/learn';

export type HitKind = 'Ghost' | 'Evidence' | 'Equipment' | 'Cursed object' | 'Map' | 'Word';

export type Hit = {
  kind: HitKind;
  id: string;
  title: string;
  /** One or two lines to show under the title. */
  blurb: string;
  /** Where tapping it goes. */
  href: { pathname: string; params?: Record<string, string> };
};

type Entry = Hit & { haystack: string };

// "{use}" style key placeholders read badly in search results.
const clean = (s: string) => s.replace(/\{(\w+)\}/g, '').replace(/\s+/g, ' ').trim();
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '');

function build(): Entry[] {
  const out: Entry[] = [];
  for (const g of GHOSTS) {
    const ev = g.evidence.map((id) => EVIDENCE.find((e) => e.id === id)!.name);
    out.push({
      kind: 'Ghost', id: g.id, title: g.name, blurb: g.summary,
      href: { pathname: '/ghost/[id]', params: { id: g.id } },
      haystack: [g.summary, ...ev, ...g.hardTests.flatMap((t) => [t.do, t.means]), ...g.softTells, g.survive].join(' '),
    });
  }
  for (const e of EVIDENCE) {
    const ghosts = GHOSTS.filter((g) => g.evidence.includes(e.id)).map((g) => g.name);
    out.push({
      kind: 'Evidence', id: e.id, title: e.name, blurb: `${e.how} Tool: ${e.tool}.`,
      href: { pathname: '/learn', params: { section: 'evidence' } },
      haystack: [e.short, e.tool, e.how, ...e.tips, ...ghosts].join(' '),
    });
  }
  for (const t of TOOLS) {
    out.push({
      kind: 'Equipment', id: t.id, title: t.name, blurb: t.what,
      href: { pathname: '/gear', params: { section: 'tools' } },
      haystack: [t.what, t.goes ?? '', ...t.steps, ...(t.tiers ?? []).map((x) => `${x.tier} ${x.detail}`)].map(clean).join(' '),
    });
  }
  for (const c of CURSED_ITEMS) {
    out.push({
      kind: 'Cursed object', id: c.id, title: c.name, blurb: `${c.goodFor} Costs ${c.cost}.`,
      href: { pathname: '/gear', params: { section: 'cursed' } },
      haystack: [c.goodFor, c.cost, ...c.steps, ...c.huntIf, ...c.safe].map(clean).join(' '),
    });
  }
  for (const m of MAPS) {
    out.push({
      kind: 'Map', id: m.name, title: m.name, blurb: `${m.size} map · ${m.floors} ${m.floors === 1 ? 'floor' : 'floors'} · ${m.rooms} rooms · unlocks at ${m.unlock}`,
      href: { pathname: '/gear', params: { section: 'maps' } },
      haystack: `${m.size} map`,
    });
  }
  for (const w of GLOSSARY) {
    out.push({
      kind: 'Word', id: w.term, title: w.term, blurb: w.meaning,
      href: { pathname: '/learn', params: { section: 'words' } },
      haystack: w.meaning,
    });
  }
  return out.map((e) => ({ ...e, haystack: norm(`${e.title} ${e.haystack}`) }));
}

let INDEX: Entry[] | null = null;

/** Every word of the query must appear; names that match rank first. */
export function search(query: string, limit = 40): Hit[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  INDEX ??= build();
  const scored: { hit: Entry; score: number }[] = [];
  for (const e of INDEX) {
    if (!words.every((w) => e.haystack.includes(w))) continue;
    const title = norm(e.title);
    let score = 0;
    for (const w of words) {
      if (title === w) score += 100;
      else if (title.startsWith(w)) score += 60;
      else if (title.split(/\s+/).some((p) => p.startsWith(w))) score += 40;
      else if (title.includes(w)) score += 20;
    }
    if (e.kind === 'Ghost') score += 5; // ghosts are what people look up most
    scored.push({ hit: e, score });
  }
  scored.sort((a, b) => b.score - a.score || a.hit.title.localeCompare(b.hit.title));
  return scored.slice(0, limit).map(({ hit: { haystack: _h, ...hit } }) => hit);
}
