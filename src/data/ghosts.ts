import type { EvidenceId } from './evidence';

// Ghost data for game version v0.20 (Resonance, Nov 24 2026).
// Sources: Phasmopedia (data from the Phasmophobia Fandom wiki, verified for
// v0.19.0.2), ESTNN's 30-ghost evidence table and Resonance patch notes.
// Update DATA_VERSION whenever a patch changes a ghost.
export const DATA_VERSION = 'v0.21 (December 2026, rev 3)';

export type HuntPace = 'early' | 'normal' | 'late';

export type Ghost = {
  id: string;
  name: string;
  evidence: [EvidenceId, EvidenceId, EvidenceId];
  /** Always shows this evidence when at least one evidence is given. */
  guaranteed?: EvidenceId;
  /** The Mimic: shows fake Ghost Orbs on top of its real evidence. */
  fakeOrbs?: boolean;
  huntSanity: string;
  pace: HuntPace;
  speed: string;
  summary: string;
  /** Tests you can trust. */
  hardTests: { do: string; means: string }[];
  /** Tells that hint, but don't prove anything on their own. */
  softTells: string[];
  survive: string;
  confusedWith: string[];
};

export const GHOSTS: Ghost[] = [
  {
    id: 'aswang', name: 'Aswang', evidence: ['freezing', 'writing', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '1.53 → 2.52 m/s',
    summary: 'Slow at the start of a hunt, but once it sees you it speeds up faster than any other ghost. It cannot kill you inside a hiding spot.',
    hardTests: [
      { do: 'Hide in a closet or locker during a hunt.', means: 'If the ghost reaches your hiding spot and the hunt ends instantly, it is an Aswang.' },
    ],
    softTells: ['Its next hunt comes straight for the player whose hiding spot it reached.'],
    survive: 'Hide in an official hiding spot. Break line of sight early, before it builds up speed.',
    confusedWith: ['revenant'],
  },
  {
    id: 'banshee', name: 'Banshee', evidence: ['orbs', 'uv', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Picks one player at the start of the contract and only goes after them.',
    hardTests: [
      { do: 'Point a Parabolic Microphone at the ghost room.', means: 'A unique scream points to a Banshee.' },
    ],
    softTells: ['During hunts it ignores players who are not its target.', 'Singing ghost events are common.'],
    survive: 'If you are the target, play safe. Everyone else can keep investigating during hunts.',
    confusedWith: ['kormos'],
  },
  {
    id: 'dayan', name: 'Dayan', evidence: ['emf', 'orbs', 'spiritbox'],
    huntSanity: '65% / 45% / 50%', pace: 'normal', speed: '1.2 – 2.25 m/s',
    summary: 'If you move near her, she is one of the fastest ghosts in the game. If you stand still, one of the slowest.',
    hardTests: [
      { do: 'During a hunt, freeze in place when she is close, then take a step.', means: 'A big speed drop when you stand still and a jump when you move points to a Dayan.' },
    ],
    softTells: [],
    survive: 'When she is near you, stop moving.',
    confusedWith: ['kormos'],
  },
  {
    id: 'deildegast', name: 'Deildegast', evidence: ['emf', 'writing', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '3.0 → 0.4 m/s',
    summary: 'Starts every contract very fast (3 m/s). Every different object players pick up or use outside hunts slows it down.',
    hardTests: [
      { do: 'Watch whether it speeds up when it sees you during a hunt.', means: 'If it gains speed from line of sight, it is NOT a Deildegast. Its speed is locked once a hunt starts.' },
    ],
    softTells: ['Very dangerous early, calmer later. Cursed possessions do not slow it.', 'Its speed resets to 3 m/s after a hunt or a burned crucifix.'],
    survive: 'Pick up and use around 15 different objects between hunts to slow it down.',
    confusedWith: ['thaye'],
  },
  {
    id: 'demon', name: 'Demon', evidence: ['freezing', 'uv', 'writing'],
    huntSanity: '70% (rarely any)', pace: 'early', speed: '1.7 m/s',
    summary: 'The most aggressive ghost. Hunts from 70% sanity, sometimes at any sanity, with a short break between hunts.',
    hardTests: [
      { do: 'Smudge the ghost (confirm it is right there), then time it.', means: 'A hunt clearly before 90 seconds (after about 60s) proves Demon. A hunt at 90s+ does NOT rule it out.' },
      { do: 'Place a crucifix and watch where charges burn.', means: 'Its crucifix range is 1.5× normal. A burn from well outside normal range points to Demon.' },
    ],
    softTells: ['Hunt attempts coming back to back, including crucifix burns.'],
    survive: 'If it is hunting a lot and Demon is still on your list, treat it as a Demon. Carry incense and stay near hiding spots.',
    confusedWith: ['myling', 'hantu', 'shade'],
  },
  {
    id: 'deogen', name: 'Deogen', evidence: ['spiritbox', 'writing', 'dots'], guaranteed: 'spiritbox',
    huntSanity: '40%', pace: 'late', speed: '3.0 → 0.4 m/s',
    summary: 'Always knows where you are during a hunt. Comes at you very fast, then becomes the slowest ghost once it is close.',
    hardTests: [
      { do: 'Ask the spirit box questions while standing within about a meter of it.', means: 'A heavy breathing reply points to Deogen. It only has a chance to do this, so ask several times.' },
      { do: 'Watch a hunt from a safe spot.', means: 'Beelines to a player wherever they hide, then crawls once close = Deogen.' },
    ],
    softTells: ['Talking a lot on the spirit box with no breathing does not rule it out.'],
    survive: 'Hiding does not work. Loop it around furniture, it crawls once it reaches you.',
    confusedWith: ['phantom', 'yokai', 'wraith'],
  },
  {
    id: 'gallu', name: 'Gallu', evidence: ['emf', 'spiritbox', 'uv'],
    huntSanity: '50% normal / 60% enraged / 40% weakened', pace: 'normal', speed: '1.36 – 1.96 m/s',
    summary: 'It hates protective gear. Salt, incense or a crucifix makes it enraged: it hunts earlier and faster. After an enraged hunt it is left weakened for a while.',
    hardTests: [
      { do: 'Put several salt piles in its path and check them with UV.', means: 'It steps in one pile, then stops stepping in salt for a while = lean Gallu. Stepping in salt enrages it, and an enraged Gallu will not walk through new salt until it calms down.' },
      { do: 'Note how long incense blinds it during a hunt.', means: 'About 4 s when enraged, 5 s normally, 6 s when weakened. A blind that keeps changing length points to a Gallu.' },
    ],
    softTells: [
      'Hunts get earlier and faster right after you use salt, incense or a crucifix.',
      'Crucifix range shrinks when it is enraged (about 2 m less) and grows when it is weakened (about 1 m more).',
      'Enraged hunts are about 20% shorter; the hunt after that is slower.',
    ],
    survive: 'Space out your salt, incense and crucifixes so you are not stacking its rage. Right after an enraged hunt it is weakened and slow, the safest time to investigate.',
    confusedWith: ['wraith'],
  },
  {
    id: 'goryo', name: 'Goryo', evidence: ['emf', 'uv', 'dots'], guaranteed: 'dots',
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Its D.O.T.S silhouette only shows on a video camera, and only when no one is in the room.',
    hardTests: [
      { do: 'Leave the room and watch D.O.T.S through a camera.', means: 'D.O.T.S only on camera with nobody inside = Goryo. Seeing it with your own eyes rules Goryo out.' },
    ],
    softTells: ['Rarely leaves its favorite room.'],
    survive: 'Normal hunt rules.',
    confusedWith: ['wraith', 'phantom'],
  },
  {
    id: 'hantu', name: 'Hantu', evidence: ['orbs', 'freezing', 'uv'], guaranteed: 'freezing',
    huntSanity: '50%', pace: 'normal', speed: '1.4 – 2.7 m/s',
    summary: 'The colder the room, the faster it runs. It never turns the breaker back on.',
    hardTests: [
      { do: 'Turn the breaker off early and leave it.', means: 'If the ghost turns it back on, it is NOT a Hantu.' },
      { do: 'During a hunt with the breaker off, look at the ghost.', means: 'Cold breath puffs = Hantu.' },
    ],
    softTells: ['Fast in cold rooms, slow in warm ones. It does not speed up from seeing you.'],
    survive: 'Loop it through warmer rooms, never through the cold ghost room.',
    confusedWith: ['jinn', 'demon', 'mimic'],
  },
  {
    id: 'jinn', name: 'Jinn', evidence: ['emf', 'freezing', 'uv'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 – 2.5 m/s',
    summary: 'With the breaker on, it rushes you at 2.5 m/s when it sees you from far away. It never turns the breaker off.',
    hardTests: [
      { do: 'Watch the breaker (fuse box), not single lights.', means: 'If the ghost turns the breaker off, it is NOT a Jinn. Lights going off one by one do not count.' },
    ],
    softTells: ["It can drain your sanity when you are near the breaker, leaving EMF 2 or 5 there.",'A burst of speed across a room, only with the breaker on.'],
    survive: 'Turn the breaker off to take away its speed burst.',
    confusedWith: ['hantu', 'myling'],
  },
  {
    id: 'kormos', name: 'Kormos', evidence: ['orbs', 'spiritbox', 'uv'],
    huntSanity: '50% / 70%', pace: 'normal', speed: '1.7 – 2.21 m/s',
    summary: 'Nearly blind, but it hears your footsteps from far away. Stand still and it will not find you.',
    hardTests: [
      { do: 'During a hunt, turn off all electronics and stand still in the open.', means: 'If it walks past and ignores you, lean Kormos. If it heads for you the moment you sprint, that confirms it.' },
    ],
    softTells: ['Can look like a Banshee in multiplayer, since both seem to ignore some players.'],
    survive: 'Stop moving and turn your electronics off.',
    confusedWith: ['banshee', 'dayan', 'yokai'],
  },
  {
    id: 'mare', name: 'Mare', evidence: ['orbs', 'spiritbox', 'writing'],
    huntSanity: '60% dark / 40% light', pace: 'normal', speed: '1.7 m/s',
    summary: 'Hates light. It never turns a light on, and sometimes switches one off right after you turn it on.',
    hardTests: [
      { do: "Watch the lights in and around the ghost room.", means: "If the ghost ever turns a light ON, it is NOT a Mare. It only ever turns them off." },
      { do: 'Turn the ghost room light on and wait nearby.', means: 'Switched off within seconds, again and again = strong Mare sign.' },
    ],
    softTells: ['Hunts earlier when the house is dark.'],
    survive: 'Keep lights on to push its hunts later.',
    confusedWith: ['spirit', 'revenant', 'thaye'],
  },
  {
    id: 'moroi', name: 'Moroi', evidence: ['spiritbox', 'freezing', 'writing'], guaranteed: 'spiritbox',
    huntSanity: '50%', pace: 'normal', speed: '1.5 – 2.25 m/s',
    summary: 'Curses you when you hear it on the spirit box or parabolic mic. The lower the team’s sanity, the faster it moves.',
    hardTests: [
      { do: 'Smudge it during a hunt.', means: 'Incense blinds it for 50% longer than other ghosts.' },
    ],
    softTells: ["Can curse whoever it answers through the spirit box or parabolic mic, making their sanity drop twice as fast. Sanity pills lift the curse.",'Late-game hunts feel noticeably faster.', 'Hunts come early after lots of spirit box replies.'],
    survive: 'Sanity pills clear the curse. Leaving the house does not.',
    confusedWith: ['mimic', 'onryo', 'twins'],
  },
  {
    id: 'myling', name: 'Myling', evidence: ['emf', 'uv', 'writing'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Quiet when hunting: your flashlight flickers first, and you only hear footsteps once it is close.',
    hardTests: [
      { do: 'During a hunt, watch your flashlight and listen.', means: 'Flicker with silence = Myling. Most ghosts are heard about as soon as the flicker starts.' },
    ],
    softTells: ['Makes paranormal sounds on the parabolic mic more often.', 'Walls and doors can make any ghost sound quiet, so this is easy to get wrong.'],
    survive: 'Trust the flicker, not your ears.',
    confusedWith: ['demon', 'poltergeist'],
  },
  {
    id: 'obake', name: 'Obake', evidence: ['emf', 'orbs', 'uv'], guaranteed: 'uv',
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Shapeshifts during hunts and sometimes leaves a six-fingered handprint.',
    hardTests: [
      { do: "Watch the ghost's body during a hunt from a safe spot.", means: "If it briefly flickers into a different ghost model mid-hunt, it is an Obake." },
      { do: 'Check UV prints closely.', means: 'A six-finger print = Obake.' },
    ],
    softTells: ['Prints that fade unusually fast.', 'Sometimes leaves no print where you would expect one.'],
    survive: 'Normal hunt rules.',
    confusedWith: ['raiju', 'dayan'],
  },
  {
    id: 'obambo', name: 'Obambo', evidence: ['uv', 'writing', 'dots'],
    huntSanity: '10% calm / 65% aggressive', pace: 'normal', speed: '1.45 – 1.96 m/s',
    summary: 'Two personalities: about every 2 minutes it switches between calm and aggressive, even in the middle of a hunt.',
    hardTests: [
      { do: 'Time the quiet and busy stretches.', means: 'Clear 2-minute swings between dead quiet and lots of hunting point to Obambo.' },
    ],
    softTells: ['Hunts started while aggressive are 20% shorter.', 'Easy to mix up with The Twins by speed alone.'],
    survive: 'Stay out during its aggressive phase, investigate during the calm one.',
    confusedWith: ['thaye', 'twins'],
  },
  {
    id: 'oni', name: 'Oni', evidence: ['emf', 'freezing', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Loves to be seen: more active with you nearby and visible almost the whole time during a hunt.',
    hardTests: [
      { do: 'Watch which ghost events it does.', means: 'An Oni never does the floating mist ball ("airball") event. Only rule it out if you clearly SAW the mist ball drift at you, not just heard a hiss.' },
    ],
    softTells: ["Very visible during hunts: it blinks out less than other ghosts.", "Shows itself in full more often during ghost events.",'Lots of events and interactions.'],
    survive: 'Easy to spot, so get out of its sight early.',
    confusedWith: ['shade', 'twins', 'jinn'],
  },
  {
    id: 'onryo', name: 'Onryo', evidence: ['orbs', 'spiritbox', 'freezing'],
    huntSanity: '60% (any after 3 flames)', pace: 'early', speed: '1.7 m/s',
    summary: 'Afraid of fire: a nearby flame stops it from hunting. But for every three flames it blows out, it can hunt at any sanity.',
    hardTests: [
      { do: 'Keep a lit candle in the ghost room.', means: 'A hunt attempt that blows out the flame instead of starting = Onryo.' },
    ],
    softTells: ["Every third candle it blows out leads to a hunt, whatever your sanity.", "A lit flame near it stops it from burning a crucifix.",'Candles blown out a lot. Any ghost can blow out candles, so this alone is a lean, not a call.'],
    survive: 'Carry a lit flame: it works like a crucifix.',
    confusedWith: ['twins', 'mimic', 'moroi'],
  },
  {
    id: 'phantom', name: 'Phantom', evidence: ['spiritbox', 'uv', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Take its photo and it disappears. During a hunt you will barely see it.',
    hardTests: [
      { do: 'Take a photo during a ghost event.', means: 'It vanishes instantly and the photo shows no ghost = Phantom.' },
    ],
    softTells: ["Hard to see during hunts: it stays invisible for long stretches between blinks.", "Can roam to a player and leave EMF 2 far from its room.",'Looking at it drains your sanity.'],
    survive: 'Do not stare at it during events.',
    confusedWith: ['goryo', 'deogen', 'gallu'],
  },
  {
    id: 'poltergeist', name: 'Poltergeist', evidence: ['spiritbox', 'uv', 'writing'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Throws things, often many at once and hard. Since Resonance it can also interact with objects instead of throwing.',
    hardTests: [
      { do: 'Pile small objects in the ghost room.', means: 'Several thrown at once = Poltergeist.' },
    ],
    softTells: ['Powerless with nothing to throw.'],
    survive: 'Clear throwables out of the ghost room.',
    confusedWith: ['myling', 'demon'],
  },
  {
    id: 'raiju', name: 'Raiju', evidence: ['emf', 'orbs', 'dots'],
    huntSanity: '50% / 65% near electronics', pace: 'early', speed: '1.7 – 2.5 m/s',
    summary: 'Feeds on your equipment: near anything turned on, it hunts earlier and runs at 2.5 m/s.',
    hardTests: [
      { do: 'During a hunt, leave an active electronic in its path.', means: 'A big speed burst near the electronic = Raiju.' },
    ],
    softTells: ["Messes with electronics from farther away than other ghosts during hunts.",'Bigger maps make its speed range larger (6, 8 or 10 m).'],
    survive: 'Turn electronics off and stay away from active ones during hunts.',
    confusedWith: ['obake', 'dayan'],
  },
  {
    id: 'revenant', name: 'Revenant', evidence: ['orbs', 'freezing', 'writing'],
    huntSanity: '50%', pace: 'normal', speed: '1.0 → 3.0 m/s',
    summary: 'Painfully slow when it cannot find you, and almost twice as fast as any other ghost once it detects you.',
    hardTests: [
      { do: 'Watch a hunt from a safe spot.', means: 'Crawling while searching, then a sudden huge sprint = Revenant. Every ghost speeds up a little when it sees you; a Revenant’s jump is dramatic.' },
    ],
    softTells: ['Seeming "slower when I was far away" fits most ghosts. Do not call it on that alone.'],
    survive: 'Break line of sight immediately and hide.',
    confusedWith: ['aswang', 'shade', 'thaye'],
  },
  {
    id: 'shade', name: 'Shade', evidence: ['emf', 'freezing', 'writing'],
    huntSanity: '35%', pace: 'late', speed: '1.7 m/s',
    summary: 'The shyest ghost: with someone in the same room it does not interact, do ghost events, or hunt.',
    hardTests: [
      { do: 'Stand in the ghost room for a while, then leave.', means: 'Quiet while you are there, active when you leave = Shade.' },
    ],
    softTells: ["It will not start a hunt or a ghost event while someone is in its room.", "Prefers the shadowy form during ghost events.",'Slow to start hunting at all. Once it does hunt, it chases like any other ghost.'],
    survive: 'Keep sanity up and it will rarely hunt.',
    confusedWith: ['oni', 'revenant', 'spirit'],
  },
  {
    id: 'spirit', name: 'Spirit', evidence: ['emf', 'spiritbox', 'writing'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'The basic ghost with no special strength. Incense is what gives it away.',
    hardTests: [
      { do: 'Smudge it outside a hunt (confirm it is right there), then time it.', means: 'No hunt for about 3 minutes = lean Spirit. A hunt between 90s and 3 min rules it out.' },
    ],
    softTells: ['Ordinary light flicks and throws can make it look like other ghosts.'],
    survive: 'Normal hunt rules. Incense buys you extra time.',
    confusedWith: ['mare', 'poltergeist', 'shade'],
  },
  {
    id: 'thaye', name: 'Thaye', evidence: ['orbs', 'writing', 'dots'],
    huntSanity: '75% young → 15% old', pace: 'early', speed: '2.75 → 1.0 m/s',
    summary: 'Starts out young and dangerous, and ages every time players spend time near it.',
    hardTests: [
      { do: 'Watch hunt speed over the game.', means: 'Fast early, slower and slower later, and it does not speed up when it sees you = Thaye.' },
    ],
    softTells: ["Ask its age on the Ouija board: it gets older over the contract while players are nearby.",'Very active early in the contract.'],
    survive: 'Spend time near the ghost room between hunts to age it.',
    confusedWith: ['deildegast', 'obambo', 'mare'],
  },
  {
    id: 'mimic', name: 'The Mimic', evidence: ['spiritbox', 'freezing', 'uv'], fakeOrbs: true,
    huntSanity: 'Varies', pace: 'normal', speed: 'Varies',
    summary: 'Copies other ghosts’ behavior, but cannot copy their evidence. It always leaves extra Ghost Orbs.',
    hardTests: [
      { do: 'Point a camera into the ghost room.', means: 'On Nightmare, orbs with an evidence combo that cannot otherwise show orbs = Mimic.' },
    ],
    softTells: ['Behavior changes during the game, matching different ghosts.'],
    survive: 'Treat it like whatever ghost it is copying.',
    confusedWith: ['hantu', 'onryo', 'moroi'],
  },
  {
    id: 'twins', name: 'The Twins', evidence: ['emf', 'spiritbox', 'freezing'],
    huntSanity: '50%', pace: 'normal', speed: '1.5 / 1.9 m/s',
    summary: 'Looks like two ghosts but is one: it interacts near and far at the same time, and each hunt it picks slow or fast.',
    hardTests: [
      { do: 'Put sound or motion sensors in two areas.', means: 'Two pings far apart at the same moment = Twins.' },
    ],
    softTells: ['Hunt speed changes from one hunt to the next.', 'Can rack up lots of interactions, including candles.'],
    survive: 'A hunt can start away from the ghost room. Stay alert anywhere.',
    confusedWith: ['onryo', 'obambo', 'moroi'],
  },
  {
    id: 'wraith', name: 'Wraith', evidence: ['emf', 'spiritbox', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Never steps in salt. Sometimes teleports to a player.',
    hardTests: [
      { do: 'Put salt piles in doorways it uses.', means: 'Salt disturbed or footprints = NOT a Wraith. Salt untouched while it clearly walked past = lean Wraith. If it stepped in salt once and then avoided it, think Gallu instead.' },
    ],
    softTells: ["Can teleport to a player, leaving EMF 2 right next to them, far from the ghost room."],
    survive: 'Normal hunt rules.',
    confusedWith: ['goryo', 'deogen', 'gallu'],
  },
  {
    id: 'yokai', name: 'Yokai', evidence: ['orbs', 'spiritbox', 'dots'],
    huntSanity: '50% (80% when you talk)', pace: 'early', speed: '1.7 m/s',
    summary: 'Talking near it lets it hunt at 80% sanity. During a hunt it is nearly deaf.',
    hardTests: [
      { do: 'During a hunt, talk a few meters away from it.', means: 'If it walks past without reacting, lean Yokai.' },
    ],
    softTells: ['Early hunts right after lots of chatting in its room.'],
    survive: 'Stay quiet near it, and keep your distance in hunts.',
    confusedWith: ['kormos', 'deogen'],
  },
  {
    id: 'yurei', name: 'Yurei', evidence: ['orbs', 'freezing', 'dots'],
    huntSanity: '50%', pace: 'normal', speed: '1.7 m/s',
    summary: 'Shuts a door in one motion and takes 15% of your sanity with it. Smudge it and it is trapped in its room.',
    hardTests: [
      { do: 'Smudge the ghost room with the ghost inside.', means: 'All activity stays stuck in that room for a while = Yurei.' },
      { do: 'Watch doors.', means: 'A door slammed fully shut on its own, plus a sanity drop = Yurei.' },
    ],
    softTells: ['Since Resonance it opens and closes doors during hunts, faster than other ghosts.'],
    survive: 'Keep sanity pills handy.',
    confusedWith: ['oni', 'hantu'],
  },
];

export const GHOST_BY_ID: Record<string, Ghost> = Object.fromEntries(GHOSTS.map((g) => [g.id, g]));
