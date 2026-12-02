import type { EvidenceId } from './evidence';

export type Difficulty = {
  id: string;
  name: string;
  /** How many of the ghost's 3 evidence can be found. */
  evidenceShown: number;
  grace: string;
  huntSmall: string;
  huntMedium: string;
  huntLarge: string;
  notes: string;
};

export const DIFFICULTIES: Difficulty[] = [
  { id: 'amateur', name: 'Amateur', evidenceShown: 3, grace: '5s', huntSmall: '15s', huntMedium: '30s', huntLarge: '40s', notes: '5 minutes of setup time before the ghost can hunt.' },
  { id: 'intermediate', name: 'Intermediate', evidenceShown: 3, grace: '—', huntSmall: '20s', huntMedium: '40s', huntLarge: '50s', notes: 'Shorter setup time than Amateur.' },
  { id: 'professional', name: 'Professional', evidenceShown: 3, grace: '3s', huntSmall: '30s', huntMedium: '50s', huntLarge: '60s', notes: 'No setup time.' },
  { id: 'nightmare', name: 'Nightmare', evidenceShown: 2, grace: '2s', huntSmall: '30s', huntMedium: '50s', huntLarge: '60s', notes: 'One evidence is hidden. Sanity is hidden. Fewer hiding spots.' },
  { id: 'insanity', name: 'Insanity', evidenceShown: 1, grace: '2s', huntSmall: '30s', huntMedium: '50s', huntLarge: '60s', notes: 'Two evidence are hidden. No cursed possession by default.' },
  { id: 'zero', name: 'No evidence', evidenceShown: 0, grace: '—', huntSmall: '—', huntMedium: '—', huntLarge: '—', notes: 'Custom games and challenges set to 0 evidence. Only behavior tells the ghosts apart (the Mimic still shows orbs).' },
];

// ---------------------------------------------------------------- controls
// Default bindings. PC keys agree across every source; two controller buttons
// (Use, Journal) differ between sources, so they're flagged as "check".
export type Platform = 'pc' | 'xbox' | 'ps';
export type ControlId =
  | 'interact' | 'use' | 'holdUse' | 'place' | 'pickup' | 'drop' | 'switch'
  | 'flashlight' | 'headgear' | 'crouch' | 'sprint' | 'talk' | 'radio' | 'journal';

export const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'pc', label: 'PC' },
  { id: 'xbox', label: 'Xbox' },
  { id: 'ps', label: 'PlayStation' },
];

export const CONTROLS: { id: ControlId; action: string; pc: string; xbox: string; ps: string; unsure?: boolean }[] = [
  { id: 'interact', action: 'Open doors, flip light switches', pc: 'Left click', xbox: 'X', ps: '□' },
  { id: 'use', action: 'Use / turn on the item in your hand', pc: 'Right click', xbox: 'RT', ps: 'R2', unsure: true },
  { id: 'holdUse', action: 'Hold to use (thermometer reading, record)', pc: 'Hold right click', xbox: 'Hold RT', ps: 'Hold R2', unsure: true },
  { id: 'place', action: 'Place it exactly where you’re looking', pc: 'F', xbox: 'LT', ps: 'L2' },
  { id: 'pickup', action: 'Pick up', pc: 'E', xbox: 'X', ps: '□' },
  { id: 'drop', action: 'Drop at your feet', pc: 'G', xbox: 'B', ps: '○' },
  { id: 'switch', action: 'Switch items', pc: 'Q / mouse wheel', xbox: 'Y', ps: '△' },
  { id: 'flashlight', action: 'Flashlight on/off', pc: 'T', xbox: 'D-pad ↓', ps: 'D-pad ↓' },
  { id: 'headgear', action: 'Head gear on/off', pc: 'Hold T', xbox: 'Hold D-pad ↓', ps: 'Hold D-pad ↓' },
  { id: 'crouch', action: 'Crouch', pc: 'C', xbox: 'R3', ps: 'R3' },
  { id: 'sprint', action: 'Sprint', pc: 'Shift', xbox: 'L3', ps: 'L3' },
  { id: 'talk', action: 'Talk out loud (the ghost can hear)', pc: 'V', xbox: 'LB', ps: 'L1' },
  { id: 'radio', action: 'Talk on the radio (whole team)', pc: 'B', xbox: 'RB', ps: 'R1' },
  { id: 'journal', action: 'Open the journal', pc: 'J', xbox: 'View', ps: 'Touch pad', unsure: true },
];

export const CONTROLS_NOTE =
  'Every control can be changed in Settings → Controls. Buttons marked * differ between game versions and guides, so check yours there.';

// ---------------------------------------------------------------- equipment

/**
 * Steps can mention a control as {use}, {place}, {drop}, {pickup}, {interact},
 * {switch}, {flashlight}, {holdUse}, {talk}; the app shows the right button
 * for the player's platform.
 */
export type Tool = {
  id: string;
  name: string;
  kind: 'evidence' | 'optional';
  evidence?: EvidenceId;
  what: string;
  steps: string[];
  /** Where it can go. */
  goes?: string;
  /** Keeps working when you set it down switched on. */
  staysOn?: boolean;
  /** Counts as an active electronic near you in a hunt. */
  electronic?: boolean;
  tiers?: { tier: string; detail: string }[];
  isNew?: boolean;
};

export const TOOLS: Tool[] = [
  {
    id: 'emf', name: 'EMF Reader', kind: 'evidence', evidence: 'emf', electronic: true, staysOn: true,
    what: 'Reads ghost activity from 1 to 5. Only a 5 is evidence.',
    goes: 'In your hand, or switched on and left on the floor or a table.',
    steps: [
      'Press {use} to turn it on.',
      'Walk to where the ghost just touched something: a thrown item, a door, a light switch. A reading lasts about 20 seconds.',
      'Or press {place} to set it down, switched on, next to things the ghost likes to throw.',
    ],
    tiers: [
      { tier: 'Tier I', detail: '1.7 m range, needle swings past 5' },
      { tier: 'Tier II', detail: '2 m range, all 5 lights + high beep' },
      { tier: 'Tier III', detail: '3.5 m range, shows level, distance and direction' },
    ],
  },
  {
    id: 'spiritbox', name: 'Spirit Box', kind: 'evidence', evidence: 'spiritbox', electronic: true, staysOn: true,
    what: 'Lets the ghost answer questions. Red = no answer, white = answer.',
    goes: 'Best in your hand. It also works set down, as long as you stay in range.',
    steps: [
      'Turn off every light in the room (equipment lights are fine).',
      'Press {use} to turn it on and stand close: 3–5 m depending on tier.',
      'Hold {talk} and ask out loud, e.g. "Where are you?" or "Give us a sign". You can also pick a question from the text menu.',
      'Ask several times. It doesn’t always answer even when the ghost has it.',
      'Turn it off when you’re done: the static hides other ghost sounds.',
    ],
    tiers: [
      { tier: 'Tier I', detail: '3 m range, answers 50% of the time' },
      { tier: 'Tier II', detail: '4 m range, 60%' },
      { tier: 'Tier III', detail: '5 m range, 70%' },
    ],
  },
  {
    id: 'dots', name: 'D.O.T.S Projector', kind: 'evidence', evidence: 'dots', electronic: true, staysOn: true,
    what: 'Projects green dots. The ghost shows up as a moving shape inside them.',
    goes: 'On a wall or the floor, where the ghost walks.',
    steps: [
      'Press {use} to turn it on, then look at a wall or the floor and press {place}.',
      'Turn the room light off so the dots show.',
      'Watch with your eyes, or point a Video Camera at it and watch from the truck. A Goryo only shows on camera with nobody in the room.',
      'Tier III: {interact} on it once to freeze its sweep, again to turn it off.',
    ],
    tiers: [
      { tier: 'Tier I', detail: 'Laser pen: hold it or place it, narrow 7.5 m beam' },
      { tier: 'Tier II', detail: 'Sticks to most surfaces, 2.4 m bubble, can’t be held' },
      { tier: 'Tier III', detail: 'Wall projector, wide sweeping 7 m cone, can’t be held' },
    ],
  },
  {
    id: 'book', name: 'Ghost Writing Book', kind: 'evidence', evidence: 'writing',
    what: 'A book the ghost can write or draw in.',
    goes: 'Flat on the floor or a table in the ghost room.',
    steps: [
      'Look at the floor or a table in the ghost room and press {place}. It doesn’t need turning on.',
      'Leave the room for a while, then check it. Writing can take a few minutes.',
    ],
  },
  {
    id: 'thermometer', name: 'Thermometer', kind: 'evidence', evidence: 'freezing',
    what: 'Reads the temperature of the room you’re in.',
    goes: 'Carried. You take readings, you don’t leave it.',
    steps: [
      'Tier I: just carry it into a room and wait for the liquid to settle. No button.',
      'Tier II and III: press {use} to turn on, then {holdUse} for a reading.',
      'Under 1°C is Freezing evidence (0.7°C counts, 1.0°C doesn’t). Use Celsius. Cold lingers, so the coldest room isn’t always the ghost room.',
      'Turning the breaker off at the start makes rooms cool faster.',
    ],
    electronic: true,
  },
  {
    id: 'uv', name: 'UV Light', kind: 'evidence', evidence: 'uv', electronic: true,
    what: 'Shows the prints the ghost left behind.',
    goes: 'In your hand. The Tier II glowstick can be dropped and keeps glowing.',
    steps: [
      'Press {use} to turn it on and point it at doors, light switches, windows and salt piles the ghost touched.',
      'Keep the light on a print until it lights up: about 5s on Tier I, 1.5s on Tier III.',
      'Glowstick (Tier II): press {drop} by a door to light the area, and {use} to shake it brighter. It isn’t electronic, so it won’t draw the ghost.',
    ],
    tiers: [
      { tier: 'Tier I', detail: 'Narrow far beam, 5s to light a print' },
      { tier: 'Tier II', detail: 'Glowstick: lights all around, glows ~60s, shake to recharge' },
      { tier: 'Tier III', detail: 'Wide bright beam, 1.5s to light a print' },
    ],
  },
  {
    id: 'camera', name: 'Video Camera', kind: 'evidence', evidence: 'orbs', electronic: true, staysOn: true,
    what: 'Films the room in night vision and streams it to the truck.',
    goes: 'On a flat surface or a Tripod, or in your hand.',
    steps: [
      'Press {use} to turn it on, and make sure night vision is on.',
      'Look at a table, shelf or Tripod in the ghost room and press {place}. On a Tripod the ghost knocks it over less.',
      'Turn off room lights and your flashlight: light washes out the orbs.',
      'Watch it on the truck computer. No orbs for a while? Move it, since orbs drift.',
    ],
  },
  {
    id: 'flashlight', name: 'Flashlight', kind: 'evidence', electronic: true, staysOn: true,
    what: 'Lights your way. Flickers when a hunt starts.',
    goes: 'In your hand (it clips to your shoulder when you hold something else), or left on the floor.',
    steps: [
      'Press {flashlight} to turn it on or off, any time.',
      'Drop it switched on with {drop} to light a room or a hallway.',
      'During a hunt, turn it off when hiding. Active electronics help the ghost find you.',
    ],
  },
  {
    id: 'crucifix', name: 'Crucifix', kind: 'optional',
    what: 'Stops a hunt from starting near it.',
    goes: 'On the floor in the ghost room, near where it hangs out.',
    steps: [
      'Before a hunt, press {place} on the floor in the ghost room. No button to turn on.',
      'It only stops a hunt from starting. Once a hunt is running, it does nothing.',
    ],
    tiers: [
      { tier: 'Tier I', detail: '3 m range, stops 1 hunt' },
      { tier: 'Tier II', detail: '4 m range, stops 2 hunts' },
      { tier: 'Tier III', detail: '5 m range, stops 2 hunts. Only Tier III stops a cursed hunt.' },
    ],
  },
  {
    id: 'incense', name: 'Incense (smudge stick)', kind: 'optional',
    what: 'Blocks hunts for a while, or blinds the ghost during one.',
    goes: 'In your hand while it burns.',
    steps: [
      'Carry a Lighter too. Hold the incense and press {use} to light it.',
      'Outside a hunt: light it right where the ghost is. It blocks hunts ~90s (Spirit ~3 min, Demon ~60s).',
      'In a hunt: light it when the ghost is near you to blind it for a few seconds, then run.',
    ],
  },
  { id: 'igniter', name: 'Igniter / Lighter', kind: 'optional', what: 'Lights incense, candles, firelights and the Summoning Circle.', steps: ['Keep it in your inventory alongside incense or a firelight.'] },
  {
    id: 'firelight', name: 'Firelight', kind: 'optional', staysOn: true,
    what: 'A flame you can set down.',
    goes: 'On the floor or a table.',
    steps: [
      'Light it with a Lighter, then press {place} where you want it.',
      'If the ghost keeps blowing it out, lean Onryo. A lit flame near an Onryo blocks its hunt.',
    ],
  },
  {
    id: 'salt', name: 'Salt', kind: 'optional',
    what: 'Piles that show where the ghost walks.',
    goes: 'On the floor in doorways and hallways.',
    steps: [
      'Aim at the floor and press {use} to pour a pile.',
      'Check it later with a UV Light for footprints. Disturbed salt means it walked there.',
      'A Wraith never steps in salt.',
    ],
    tiers: [{ tier: 'Tier I', detail: '2 piles' }, { tier: 'Tier II', detail: '3 piles' }, { tier: 'Tier III', detail: '3 piles, slows the ghost in hunts' }],
  },
  { id: 'pills', name: 'Sanity Medication', kind: 'optional', what: 'Restores sanity, so hunts come later.', steps: ['Hold it and press {use} to take it. It also clears a Moroi curse.'] },
  { id: 'parabolic', name: 'Parabolic Microphone', kind: 'optional', electronic: true, what: 'Picks up paranormal sounds from far away.', goes: 'In your hand.', steps: ['Press {use} to turn it on and sweep it slowly around the house.', 'Listen for a Banshee scream.'] },
  { id: 'sound', name: 'Sound Sensor', kind: 'optional', staysOn: true, what: 'Pings the truck map when it hears a sound.', goes: 'On a wall.', steps: ['Look at a wall and press {place}.', 'Watch the truck map for pings. Two far-apart pings at the same moment point to The Twins.'] },
  { id: 'motion', name: 'Motion Sensor', kind: 'optional', staysOn: true, what: 'Lights up when something passes.', goes: 'On a wall, across a hallway or doorway.', steps: ['Look at a wall and press {place}.', 'It lights up (and shows in the truck) when the ghost walks by.'] },
  { id: 'tripod', name: 'Tripod', kind: 'optional', what: 'A stand for the Video Camera.', goes: 'On the floor.', steps: ['Carry it in and press {place}.', 'Then hold a Video Camera, look at the Tripod and press {place} to mount it.'] },
  { id: 'photo', name: 'Photo Camera', kind: 'optional', electronic: true, what: 'Takes photos for money and for tests.', goes: 'In your hand.', steps: ['Press {use} to take a photo.', 'Photograph the ghost during an event: if it vanishes, it’s a Phantom.'] },
  { id: 'dowsing', name: 'Dowsing Rods', kind: 'optional', isNew: true, what: 'Points toward the Bone.', goes: 'In your hand.', steps: ['Hold them and walk: they point toward the Bone. Best on large maps. Higher tiers narrow it down, e.g. to the floor.'] },
];

export type Cursed = {
  id: string;
  name: string;
  cost: string;
  does: string;
  danger: string;
};

export const CURSED_RULES = [
  'One cursed possession spawns per contract (none on Insanity by default).',
  'Using one ends any setup time.',
  'A cursed hunt has a 1-second grace period and ignores sanity.',
  'After a cursed hunt, every hunt lasts 20 seconds longer.',
  'Only a Tier III crucifix with both charges stops a cursed hunt.',
];

export const CURSED: Cursed[] = [
  { id: 'circle', name: 'Summoning Circle', cost: '16% sanity per candle', does: 'Light all 5 candles and the ghost appears frozen in the middle for 5 seconds. Great for a photo.', danger: 'A cursed hunt starts right after. A Tier III crucifix in range cancels it.' },
  { id: 'ouija', name: 'Ouija Board', cost: '5–50% per question', does: 'Ask the ghost questions: where it is, its age, where the Bone is.', danger: 'Always say "Goodbye" when done. Never ask to play hide and seek.' },
  { id: 'mirror', name: 'Haunted Mirror', cost: '20% minimum', does: 'Shows a live view of the ghost’s favorite room.', danger: 'Shatters into a cursed hunt if used below 20% sanity.' },
  { id: 'musicbox', name: 'Music Box', cost: '2.6% per second nearby', does: 'The ghost sings if it is within 20 m, giving away its spot.', danger: 'Don’t drop or throw it while it plays.' },
  { id: 'voodoo', name: 'Voodoo Doll', cost: '5% per pin', does: 'Forces the ghost to interact, which can give EMF 5 or UV.', danger: 'The heart pin starts a cursed hunt.' },
  { id: 'tarot', name: 'Tarot Cards', cost: 'Varies by card', does: '10 random cards: sanity up or down, ghost events, even a revive.', danger: 'Death card = cursed hunt. Never draw during a hunt.' },
  { id: 'paw', name: 'Monkey Paw', cost: 'Varies by wish', does: 'Make wishes: unlock doors, a hiding spot, or remove one wrong evidence.', danger: 'Every wish has a catch. "Information" brings a cursed hunt.' },
];

export type GameMap = { name: string; size: 'Small' | 'Medium' | 'Large'; floors: number; rooms: number; unlock: string };

export const LIGHT_LIMITS = { Small: 9, Medium: 8, Large: 7 } as const;

export const MAPS: GameMap[] = [
  { name: '6 Tanglewood Drive', size: 'Small', floors: 2, rooms: 12, unlock: 'Start' },
  { name: '10 Ridgeview Court', size: 'Small', floors: 3, rooms: 16, unlock: 'Level 2' },
  { name: '42 Edgefield Road', size: 'Small', floors: 3, rooms: 16, unlock: 'Level 2' },
  { name: 'Grafton Farmhouse', size: 'Small', floors: 3, rooms: 14, unlock: 'Level 4' },
  { name: 'Nell’s Diner', size: 'Small', floors: 1, rooms: 14, unlock: 'Level 5' },
  { name: '13 Willow Street', size: 'Small', floors: 2, rooms: 10, unlock: 'Level 6' },
  { name: 'Camp Woodwind', size: 'Small', floors: 1, rooms: 11, unlock: 'Level 13' },
  { name: 'Bleasdale Farmhouse', size: 'Medium', floors: 3, rooms: 21, unlock: 'Level 4' },
  { name: 'Prison', size: 'Medium', floors: 2, rooms: 31, unlock: 'Level 11' },
  { name: 'Maple Lodge Campsite', size: 'Medium', floors: 3, rooms: 28, unlock: 'Level 13' },
  { name: 'Point Hope', size: 'Medium', floors: 10, rooms: 16, unlock: 'Level 15' },
  { name: 'Brownstone High School', size: 'Large', floors: 2, rooms: 64, unlock: 'Level 8' },
  { name: 'Sunny Meadows', size: 'Large', floors: 2, rooms: 69, unlock: 'Level 17' },
];
