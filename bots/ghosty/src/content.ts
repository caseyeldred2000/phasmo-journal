// Everything Ghosty says, as plain data. No Discord calls here, so it can be checked offline.
import { EVIDENCE, EVIDENCE_BY_ID, type EvidenceId } from '../../../src/data/evidence';
import { DIFFICULTIES, MAPS } from '../../../src/data/gear';
import { DATA_VERSION, GHOSTS, GHOST_BY_ID, type Ghost } from '../../../src/data/ghosts';
import { remainingGhosts, suggestNextEvidence, type Marks } from '../../../src/lib/filter';

export const SITE = 'https://phasmo-journal.vercel.app';
export const APP_STORE = 'https://apps.apple.com/app/id6844177331';
export const PURPLE = 0x8b2fd6;
export const GREEN = 0x39ff14;
export const FOOTER = `Phasmo Journal · AWKRD GAMING · game data ${DATA_VERSION} · unofficial fan bot`;

export type Embed = {
  title: string;
  description?: string;
  url?: string;
  color: number;
  thumbnail?: { url: string };
  fields?: { name: string; value: string; inline?: boolean }[];
  footer: { text: string };
};

const evidenceList = (g: Ghost) =>
  g.evidence.map((e) => `${EVIDENCE_BY_ID[e].name}${g.guaranteed === e ? ' (always shows)' : ''}`).join('\n') +
  (g.fakeOrbs ? '\n+ fake Ghost Orbs (always)' : '');

export function findGhost(query: string): Ghost | undefined {
  const q = query.trim().toLowerCase().replace(/^the\s+/, '');
  return GHOST_BY_ID[q] ?? GHOSTS.find((g) => g.name.toLowerCase().replace(/^the\s+/, '') === q) ?? GHOSTS.find((g) => g.name.toLowerCase().includes(q));
}

export function ghostChoices(query: string) {
  const q = query.trim().toLowerCase();
  return GHOSTS.filter((g) => !q || g.name.toLowerCase().includes(q)).slice(0, 25).map((g) => ({ name: g.name, value: g.id }));
}

export function ghostEmbed(g: Ghost): Embed {
  const fields = [
    { name: 'Evidence', value: evidenceList(g), inline: true },
    { name: 'Hunts from', value: g.huntSanity, inline: true },
    { name: 'Speed', value: g.speed, inline: true },
  ];
  if (g.hardTests.length) fields.push({ name: 'How to prove it', value: g.hardTests.map((t, i) => `**${i + 1}. ${t.do}**\n${t.means}`).join('\n').slice(0, 1024), inline: false });
  fields.push({ name: 'Surviving it', value: g.survive.slice(0, 1024), inline: false });
  return {
    title: g.name,
    description: g.summary,
    url: `${SITE}/ghost/${g.id}`,
    color: PURPLE,
    thumbnail: { url: `${SITE}/img/ghosts/${g.id}.webp` },
    fields,
    footer: { text: FOOTER },
  };
}

export const EVIDENCE_CHOICES = EVIDENCE.map((e) => ({ name: e.name, value: e.id }));
export const DIFFICULTY_CHOICES = DIFFICULTIES.map((d) => ({ name: `${d.name} (${d.evidenceShown} evidence)`, value: d.id }));

export function evidenceEmbed(found: EvidenceId[], ruled: EvidenceId[], difficultyId = 'professional'): Embed {
  const diff = DIFFICULTIES.find((d) => d.id === difficultyId) ?? DIFFICULTIES[2];
  const marks: Marks = {};
  for (const e of ruled) marks[e] = 'ruled';
  for (const e of found) marks[e] = 'found';
  const left = remainingGhosts(marks, diff.evidenceShown);
  const names = (ids: EvidenceId[]) => ids.map((e) => EVIDENCE_BY_ID[e].short).join(', ') || 'nothing';
  const lines = [`**Difficulty:** ${diff.name} · **Found:** ${names(found)} · **Ruled out:** ${names(ruled)}`];
  let title: string;
  if (left.length === 0) title = 'No ghost fits that. Double-check your evidence or the difficulty.';
  else if (left.length === 1) title = `It's a ${left[0].name}!`;
  else title = `${left.length} ghosts left`;
  if (left.length > 1) {
    lines.push(left.map((g) => `• [${g.name}](${SITE}/ghost/${g.id})`).join('\n'));
    const next = suggestNextEvidence(marks, diff.evidenceShown)[0];
    if (next) lines.push(`\n**Check next:** ${next.evidence.name} (${next.withIt} of ${left.length} have it)`);
    else if (found.length >= diff.evidenceShown) lines.push('\nThat’s all the evidence this difficulty gives. Use behavior tests in Phasmo Journal to finish.');
  }
  if (left.length === 1) lines.push(left[0].summary);
  if (found.includes('orbs') && left.some((g) => g.id === 'mimic') && left.length > 1) lines.push('Heads up: Ghost Orbs could be the Mimic’s fakes.');
  return {
    title,
    description: lines.join('\n').slice(0, 4000),
    url: left.length === 1 ? `${SITE}/ghost/${left[0].id}` : `${SITE}/journal`,
    color: left.length === 1 ? GREEN : PURPLE,
    thumbnail: left.length === 1 ? { url: `${SITE}/img/ghosts/${left[0].id}.webp` } : undefined,
    footer: { text: FOOTER },
  };
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export const CHALLENGES = [
  'No flashlights. Lights, candles and the UV only.',
  'Tier I gear only. Prove the ghost the hard way.',
  'Get a photo of the ghost before you leave.',
  'Nightmare: name the ghost with only 2 evidence and one behavior test.',
  'Smudge test: confirm or rule out Demon with the timer.',
  'Find the Bone and a cursed object, then ID the ghost.',
  'Solo contract, breaker stays off the whole game.',
  'Speedrun: correct ghost in under 5 minutes.',
  'Everyone carries a crucifix; zero hunts allowed.',
  'No talking on comms. Journal and pings only.',
];

export const randomGhost = () => pick(GHOSTS);
export const randomMap = () => pick(MAPS);
export const randomChallenge = () => pick(CHALLENGES);

/** Today's challenge, the same for everyone all day (New York time). */
export function dailyChallenge(date = new Date()) {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(date); // YYYY-MM-DD
  const n = [...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  return CHALLENGES[n % CHALLENGES.length];
}

export function appEmbed(): Embed {
  return {
    title: 'Phasmo Journal',
    description: 'The free field journal for Phasmophobia: mark evidence and it crosses off ghosts for you, with behavior tests for Nightmare, a smudge timer, every ghost explained, and live Squad rooms.',
    url: SITE,
    color: PURPLE,
    fields: [
      { name: 'iPhone', value: `[App Store](${APP_STORE})`, inline: true },
      { name: 'Browser', value: `[phasmo-journal.vercel.app](${SITE}/journal)`, inline: true },
    ],
    footer: { text: FOOTER },
  };
}

export function welcomeText(userMention: string, rulesChannelId?: string) {
  return [
    `Welcome to the AWKRD Phasmophobia community, ${userMention} 👻`,
    `This server is 18+. ${rulesChannelId ? `Have a read of <#${rulesChannelId}>, then come say hi.` : 'Come say hi when you’re settled in.'}`,
    `Stuck on a ghost? Try \`/ghost\` or \`/evidence\`. Want the full journal? Grab Phasmo Journal: ${APP_STORE}`,
  ].join('\n');
}

export const RULES = [
  '18+ only. You must be at least 18 to be here.',
  'Be cool to each other. No harassment, hate speech or targeting anyone.',
  "No cheating, exploits or mod menus. Don't share them or brag about them.",
  'Keep it clean in text and voice. No NSFW content, no spam and no self-promo without permission.',
  'Use the right channels. Bot commands go in #ghosty.',
  "Listen to the Founder and Team. If something's off, message a Team member.",
];

/** The rules post Ghosty keeps in the rules channel. */
export function rulesEmbed() {
  return {
    color: PURPLE,
    title: '📜 Server Rules',
    description: [
      'Welcome to the AWKRD Phasmophobia community. Keep these in mind:',
      '',
      ...RULES.map((r, i) => `**${i + 1}.** ${r}`),
      '',
      'Breaking these can get you removed. Questions? Ask a Founder or Team member.',
    ].join('\n'),
    footer: { text: 'AWKRD GAMING' },
  };
}
