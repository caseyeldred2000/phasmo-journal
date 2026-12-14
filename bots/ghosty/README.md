# Ghosty

The AWKRD GAMING Phasmophobia Discord bot. It answers with Phasmo Journal's own game data, so the bot and the app always agree.

## Commands
| Command | What it does |
|---|---|
| `/ghost name` | A ghost's sketch, evidence, hunt sanity, speed, the tests that prove it, how to survive |
| `/evidence found1 … ruled1 … difficulty` | Narrows down the ghost from what you found, says what to check next |
| `/random-ghost` | Random ghost |
| `/random-map` | Random map for your next contract |
| `/challenge` | Random contract challenge |
| `/daily` | Today's community challenge (same for everyone) |
| `/app` | Links to Phasmo Journal |

It also welcomes new members, posts the daily challenge at 6 PM New York time, and shares new Phasmo Journal news posts.

## Settings (environment variables on the host)
| Name | Needed | What |
|---|---|---|
| `DISCORD_TOKEN` | yes | Bot token from the Discord Developer Portal → Bot → Reset Token. Keep it secret. |
| `GUILD_ID` | recommended | The server's ID, so commands show up instantly |
| `WELCOME_CHANNEL_ID` | optional | Where to greet new members (needs **Server Members Intent** ON in the portal) |
| `RULES_CHANNEL_ID` | optional | Linked in the welcome message |
| `CHALLENGE_CHANNEL_ID` | optional | Where the daily challenge is posted |
| `NEWS_CHANNEL_ID` | optional | Where Phasmo Journal news is posted |

To copy an ID: Discord → Settings → Advanced → Developer Mode ON, then right-click the server or channel → Copy ID.

## Hosting (Railway)
The repo's `railway.json` tells Railway to build `bots/ghosty/Dockerfile`. New project → Deploy from GitHub repo → `caseyeldred2000/phasmo-journal` → add the variables above → deploy. It restarts itself if it ever crashes. Railway's Hobby plan is about $5/month.

## Checking it offline
`cd bots/ghosty && npm install && npm run check`

## Ghosty's Discord app

- Application ID: `1581886341619122260`
- Server Members Intent: on (needed for welcomes)
- Invite link (bot + slash commands; View Channels, Send Messages, Embed Links, Read Message History):
  https://discord.com/oauth2/authorize?client_id=1581886341619122260&scope=bot+applications.commands&permissions=84992
- Avatar: `avatar.png` in this folder

## New member flow

New members accept the server rules (Discord's rules screen). The moment they do, Ghosty gives them the
**Ghost Hunter** role and posts a welcome in `WELCOME_CHANNEL_ID`.

- `MEMBER_ROLE_NAME` (default `Ghost Hunter`) or `MEMBER_ROLE_ID`: the role to give.
- Ghosty needs the **Manage Roles** permission, and its own role must sit **above** Ghost Hunter in Server Settings → Roles.

## Private answers, one channel

- Every command answer is private (only the person who used it sees it), so nothing clutters the channel.
- `COMMANDS_CHANNEL_ID`: if set, Ghosty only answers there and points people to it from anywhere else.

## Phasmophobia patch notes from Steam

- `STEAM_NEWS_CHANNEL_ID`: Ghosty checks Steam's public news feed every 15 minutes and posts each new official
  Phasmophobia announcement once: title, a one-line teaser and a link to the full notes on Steam.
- On its very first run it posts only the latest update; after that, only new ones. Restarts never repost.
- `ANTHROPIC_API_KEY` (optional): Ghosty writes its own short emoji summary of each patch in its own words
  (model `SUMMARY_MODEL`, default `claude-haiku-5-5`). Without a key it posts a one-line teaser instead.
- `PATCH_PING_ROLE` (default `Ghost Hunter`): role pinged when a patch drops; `none` turns pings off.
  Ghosty's role needs "Mention @everyone, @here, and All Roles".
