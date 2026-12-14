// Ghosty: the AWKRD GAMING Phasmophobia Discord bot.
// Settings come from environment variables (see README.md). Only DISCORD_TOKEN is required.
import {
  ActivityType, ApplicationCommandOptionType, Client, Events, GatewayIntentBits, MessageFlags,
  type ApplicationCommandDataResolvable, type ChatInputCommandInteraction, type GuildMember, type TextBasedChannel,
} from 'discord.js';
import type { EvidenceId } from '../../../src/data/evidence';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../../../src/lib/config';
import {
  DIFFICULTY_CHOICES, EVIDENCE_CHOICES, FOOTER, PURPLE, SITE, appEmbed, dailyChallenge, evidenceEmbed,
  findGhost, ghostChoices, ghostEmbed, randomChallenge, randomGhost, randomMap, rulesEmbed, welcomeText,
} from './content';
import { AI_FOOTER, fetchSteamNews, steamEmbed, summarize } from './steam';

const env = (k: string) => process.env[k]?.trim() || undefined;
const TOKEN = env('DISCORD_TOKEN');
const GUILD_ID = env('GUILD_ID');
const WELCOME_CHANNEL_ID = env('WELCOME_CHANNEL_ID');
const RULES_CHANNEL_ID = env('RULES_CHANNEL_ID');
const CHALLENGE_CHANNEL_ID = env('CHALLENGE_CHANNEL_ID');
const NEWS_CHANNEL_ID = env('NEWS_CHANNEL_ID');
// If set, members can only use Ghosty's commands in this channel.
const COMMANDS_CHANNEL_ID = env('COMMANDS_CHANNEL_ID');
// Phasmophobia patch notes from Steam get posted here.
const STEAM_NEWS_CHANNEL_ID = env('STEAM_NEWS_CHANNEL_ID');
// Optional: Ghosty writes its own patch summaries with Claude when this is set.
const ANTHROPIC_API_KEY = env('ANTHROPIC_API_KEY');
const SUMMARY_MODEL = env('SUMMARY_MODEL') ?? 'claude-haiku-5-5';
// Role pinged when a patch drops (ID, or looked up by name). Set PATCH_PING_ROLE to "none" to turn pings off.
const PATCH_PING_ROLE = env('PATCH_PING_ROLE') ?? 'Ghost Hunter';
// Role given once someone accepts the rules. Set MEMBER_ROLE_ID, or Ghosty looks the role up by name.
const MEMBER_ROLE_ID = env('MEMBER_ROLE_ID');
const MEMBER_ROLE_NAME = env('MEMBER_ROLE_NAME') ?? 'Ghost Hunter';
if (!TOKEN) {
  console.error('DISCORD_TOKEN is missing. Add it in your host’s environment variables.');
  process.exit(1);
}

const ev = (name: string, description: string, required = false) => ({ type: ApplicationCommandOptionType.String as const, name, description, required, choices: EVIDENCE_CHOICES });
const COMMANDS: ApplicationCommandDataResolvable[] = [
  { name: 'ghost', description: 'Look up a ghost: evidence, tests that prove it, how to survive', options: [{ type: ApplicationCommandOptionType.String, name: 'name', description: 'Ghost name', required: true, autocomplete: true }] },
  {
    name: 'evidence', description: 'Tell Ghosty what you found and it narrows down the ghost',
    options: [
      ev('found1', 'Evidence you found', true), ev('found2', 'Evidence you found'), ev('found3', 'Evidence you found'),
      ev('ruled1', 'Evidence you ruled out'), ev('ruled2', 'Evidence you ruled out'),
      { type: ApplicationCommandOptionType.String, name: 'difficulty', description: 'Default: Professional', choices: DIFFICULTY_CHOICES },
    ],
  },
  { name: 'random-ghost', description: 'Ghosty picks a random ghost' },
  { name: 'random-map', description: 'Ghosty picks a map for your next contract' },
  { name: 'challenge', description: 'A random challenge for your next contract' },
  { name: 'daily', description: 'Today’s community challenge' },
  { name: 'app', description: 'Get Phasmo Journal on iPhone or in your browser' },
];

// Welcomes and the member role need the "Server Members" intent (switched on in the Developer Portal).
const intents = [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers];
const client = new Client({ intents });

async function textChannel(id?: string): Promise<TextBasedChannel | null> {
  if (!id) return null;
  const ch = await client.channels.fetch(id).catch(() => null);
  return ch && ch.isTextBased() && 'send' in ch ? (ch as TextBasedChannel) : null;
}

client.once(Events.ClientReady, async (c) => {
  console.log(`Ghosty is online as ${c.user.tag}`);
  c.user.setActivity('for ghosts · /ghost', { type: ActivityType.Watching });
  try {
    if (GUILD_ID) await c.application.commands.set(COMMANDS, GUILD_ID);
    else await c.application.commands.set(COMMANDS);
    console.log(`Slash commands registered ${GUILD_ID ? 'in the server' : 'globally (can take up to an hour)'}`);
  } catch (e) {
    console.error('Could not register commands:', e);
  }
  scheduleDaily();
  startNews();
  startSteamNews();
  await syncRules();
});

/** Keeps one rules post from Ghosty in the rules channel, sent silently (no notifications). */
async function syncRules() {
  const ch = await textChannel(RULES_CHANNEL_ID);
  if (!ch || !('messages' in ch) || !('send' in ch)) return;
  try {
    const embed = rulesEmbed();
    const recent = await ch.messages.fetch({ limit: 50 });
    const mine = recent.find((m) => m.author.id === client.user?.id);
    if (!mine) {
      await ch.send({ embeds: [embed], flags: MessageFlags.SuppressNotifications });
      console.log('Posted the rules');
    } else if (mine.embeds[0]?.description !== embed.description) {
      await mine.edit({ embeds: [embed] });
      console.log('Updated the rules');
    }
  } catch (e) {
    console.error('Rules post failed (does Ghosty have View, Send and Embed Links in the rules channel?):', e);
  }
}

client.on(Events.InteractionCreate, async (i) => {
  try {
    if (i.isAutocomplete() && i.commandName === 'ghost') return void (await i.respond(ghostChoices(String(i.options.getFocused()))));
    if (!i.isChatInputCommand()) return;
    if (COMMANDS_CHANNEL_ID && i.channelId !== COMMANDS_CHANNEL_ID) {
      return void (await i.reply({ content: `Ghosty only answers in <#${COMMANDS_CHANNEL_ID}>. Head over there and try again 👻`, flags: MessageFlags.Ephemeral }));
    }
    await handle(i);
  } catch (e) {
    console.error('Command failed:', e);
    if (i.isRepliable() && !i.replied) await i.reply({ content: 'Ghosty got spooked. Try that again in a moment.', flags: MessageFlags.Ephemeral }).catch(() => {});
  }
});

// Every answer is private: only the person who used the command sees it.
type ReplyBody = string | { content?: string; embeds?: object[] };
async function handle(i: ChatInputCommandInteraction) {
  const reply = (body: ReplyBody) => {
    const b = typeof body === 'string' ? { content: body } : body;
    return i.reply({ ...b, flags: MessageFlags.Ephemeral } as Parameters<typeof i.reply>[0]);
  };
  switch (i.commandName) {
    case 'ghost': {
      const g = findGhost(i.options.getString('name', true));
      return reply(g ? { embeds: [ghostEmbed(g)] } : { content: 'I don’t know that ghost. Start typing a name and pick one from the list.' });
    }
    case 'evidence': {
      const get = (k: string) => i.options.getString(k) as EvidenceId | null;
      const found = [...new Set(['found1', 'found2', 'found3'].map(get).filter(Boolean) as EvidenceId[])];
      const ruled = [...new Set(['ruled1', 'ruled2'].map(get).filter(Boolean) as EvidenceId[])].filter((e) => !found.includes(e));
      return reply({ embeds: [evidenceEmbed(found, ruled, i.options.getString('difficulty') ?? 'professional')] });
    }
    case 'random-ghost': {
      const g = randomGhost();
      return reply({ content: `👻 Ghosty picked **${g.name}**.`, embeds: [ghostEmbed(g)] });
    }
    case 'random-map': {
      const m = randomMap();
      return reply(`🗺️ Next contract: **${m.name}** (${m.size}, ${m.floors} ${m.floors === 1 ? 'floor' : 'floors'}, ${m.rooms} rooms).`);
    }
    case 'challenge':
      return reply(`🎯 Challenge: **${randomChallenge()}**`);
    case 'daily':
      return reply(`📅 Today’s community challenge: **${dailyChallenge()}**`);
    case 'app':
      return reply({ embeds: [appEmbed()] });
  }
}

/** Gives the member role and posts the welcome. Runs once they've accepted the rules. */
async function onboard(m: GuildMember) {
  if (m.user.bot) return;
  const role = MEMBER_ROLE_ID
    ? m.guild.roles.cache.get(MEMBER_ROLE_ID)
    : m.guild.roles.cache.find((r) => r.name === MEMBER_ROLE_NAME);
  if (role && !m.roles.cache.has(role.id)) {
    await m.roles.add(role, 'Accepted the server rules').catch((e) => console.error('Role add failed:', e));
  }
  const ch = await textChannel(WELCOME_CHANNEL_ID);
  if (ch && 'send' in ch) await ch.send(welcomeText(`<@${m.id}>`, RULES_CHANNEL_ID)).catch((e) => console.error('Welcome failed:', e));
}

// No rules screen (or already accepted): onboard right away. Otherwise wait for acceptance.
client.on(Events.GuildMemberAdd, async (m) => {
  if (!m.pending) await onboard(m);
});
client.on(Events.GuildMemberUpdate, async (before, after) => {
  if (before.pending && !after.pending) await onboard(after);
});

/** Posts the daily challenge at 6 PM New York time. */
function scheduleDaily() {
  if (!CHALLENGE_CHANNEL_ID) return;
  let lastDay = '';
  setInterval(async () => {
    const now = new Date();
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map((p) => [p.type, p.value]));
    const day = `${parts.year}-${parts.month}-${parts.day}`;
    if (Number(parts.hour) !== 18 || day === lastDay) return;
    lastDay = day;
    const ch = await textChannel(CHALLENGE_CHANNEL_ID);
    if (ch && 'send' in ch) await ch.send(`📅 **Daily challenge:** ${dailyChallenge(now)}\nPost your clips if you pull it off.`).catch((e) => console.error('Daily failed:', e));
  }, 60_000);
}

/** Shares new Phasmo Journal news posts (from the app's news feed) in the news channel. */
/** Checks Steam every 15 minutes and posts new Phasmophobia announcements once each. */
function startSteamNews() {
  if (!STEAM_NEWS_CHANNEL_ID) return;
  let posted: Set<string> | null = null;
  let newest = 0;
  const poll = async () => {
    try {
      const ch = await textChannel(STEAM_NEWS_CHANNEL_ID);
      if (!ch || !('messages' in ch) || !('send' in ch)) return;
      const items = await fetchSteamNews();
      if (!posted) {
        // Remember what Ghosty already posted, so a restart never reposts.
        const recent = await ch.messages.fetch({ limit: 50 });
        const mine = recent.filter((m) => m.author.id === client.user?.id && !!m.embeds[0]?.url);
        posted = new Set(mine.map((m) => m.embeds[0]!.url!));
        const known = items.filter((i) => posted!.has(i.url));
        newest = known.length ? Math.max(...known.map((i) => i.date)) : 0;
        // First run ever: only share the latest update, not the whole history.
        if (!posted.size && items.length) newest = items[items.length - 1].date - 1;
        // Upgrade the latest earlier post to Ghosty's own summary (edits don't ping anyone).
        const latest = mine.first();
        const item = latest && items.find((i) => i.url === latest.embeds[0]!.url);
        console.log(`Steam: ${items.length} items, ${posted.size} already posted, latest post ${item ? 'matched' : 'not matched'}`);
        if (latest && item && latest.embeds[0]!.footer?.text !== AI_FOOTER) {
          const summary = await summarize(item, ANTHROPIC_API_KEY, SUMMARY_MODEL);
          if (summary) { await latest.edit({ embeds: [steamEmbed(item, summary)] }); console.log('Upgraded post with a summary:', item.title); }
        }
      }
      for (const item of items) {
        if (item.date <= newest || posted.has(item.url)) continue;
        const summary = await summarize(item, ANTHROPIC_API_KEY, SUMMARY_MODEL);
        const role = pingRole(ch);
        await ch.send({
          content: role ? `<@&${role}> 👻 New Phasmophobia update!` : '👻 New Phasmophobia update!',
          embeds: [steamEmbed(item, summary)],
          allowedMentions: { roles: role ? [role] : [] },
        });
        posted.add(item.url);
        newest = item.date;
        console.log('Posted Steam update:', item.title, summary ? '(with summary)' : '(teaser only)');
      }
    } catch (e) {
      console.error('Steam news check failed:', e);
    }
  };
  void poll();
  setInterval(poll, 15 * 60 * 1000);
}

function pingRole(ch: TextBasedChannel): string | null {
  if (!PATCH_PING_ROLE || PATCH_PING_ROLE.toLowerCase() === 'none' || !('guild' in ch) || !ch.guild) return null;
  const r = ch.guild.roles.cache.get(PATCH_PING_ROLE) ?? ch.guild.roles.cache.find((x) => x.name === PATCH_PING_ROLE);
  return r?.id ?? null;
}

function startNews() {
  if (!NEWS_CHANNEL_ID) return;
  let lastId: number | null = null;
  const poll = async () => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/news?select=id,title,body,link&published=eq.true&order=id.desc&limit=5`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } });
      if (!res.ok) return;
      const posts = (await res.json()) as { id: number; title: string; body: string; link: string | null }[];
      const newest = posts[0]?.id ?? 0;
      if (lastId === null) return void (lastId = newest); // don't repost old news after a restart
      const fresh = posts.filter((p) => p.id > (lastId ?? 0)).reverse();
      lastId = Math.max(lastId, newest);
      const ch = await textChannel(NEWS_CHANNEL_ID);
      if (!ch || !('send' in ch)) return;
      for (const p of fresh) await ch.send({ embeds: [{ title: p.title, description: p.body, url: p.link ?? SITE, color: PURPLE, footer: { text: FOOTER } }] });
    } catch (e) {
      console.error('News check failed:', e);
    }
  };
  poll();
  setInterval(poll, 15 * 60_000);
}

client.login(TOKEN);
