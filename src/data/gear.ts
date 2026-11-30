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
];

export type Tool = {
  id: string;
  name: string;
  kind: 'evidence' | 'optional';
  evidence?: EvidenceId;
  what: string;
  howToUse: string;
  tiers?: { tier: string; detail: string }[];
  isNew?: boolean;
};

export const TOOLS: Tool[] = [
  { id: 'emf', name: 'EMF Reader', kind: 'evidence', evidence: 'emf', what: 'Reads ghost activity from 1 to 5.', howToUse: 'Hold it where the ghost just interacted. Only a 5 counts as evidence.' },
  { id: 'spiritbox', name: 'Spirit Box', kind: 'evidence', evidence: 'spiritbox', what: 'Lets the ghost answer questions.', howToUse: 'Lights off, stand close, ask "Where are you?" or "Are you here?".' },
  { id: 'dots', name: 'D.O.T.S Projector', kind: 'evidence', evidence: 'dots', what: 'Projects a field of green dots the ghost shows up in.', howToUse: 'Place it where the ghost walks and watch with your eyes or a camera.' },
  { id: 'book', name: 'Ghost Writing Book', kind: 'evidence', evidence: 'writing', what: 'A book the ghost can write in.', howToUse: 'Put it down in the ghost room and leave it.' },
  { id: 'thermometer', name: 'Thermometer', kind: 'evidence', evidence: 'freezing', what: 'Reads the room temperature.', howToUse: 'The coldest room is usually the ghost room. Below 0°C is evidence.' },
  { id: 'uv', name: 'UV Light', kind: 'evidence', evidence: 'uv', what: 'Reveals prints the ghost left.', howToUse: 'Shine it on doors, switches and salt after the ghost touches them.' },
  { id: 'camera', name: 'Video Camera', kind: 'evidence', evidence: 'orbs', what: 'Records the room with night vision.', howToUse: 'Point it into the ghost room and watch the truck feed for orbs.' },
  { id: 'flashlight', name: 'Flashlight', kind: 'evidence', what: 'Lights your way. Flickers when a hunt starts.', howToUse: 'Turn it off when hiding: ghosts are drawn to active electronics.' },
  {
    id: 'crucifix', name: 'Crucifix', kind: 'optional', what: 'Stops a hunt from starting near it.', howToUse: 'Place it in the ghost room before a hunt. It does nothing once a hunt is running.',
    tiers: [
      { tier: 'Tier I', detail: '3 m range, stops 1 hunt' },
      { tier: 'Tier II', detail: '4 m range, stops 2 hunts' },
      { tier: 'Tier III', detail: '5 m range, stops 2 hunts. Only Tier III stops a cursed hunt.' },
    ],
  },
  { id: 'incense', name: 'Incense (smudge stick)', kind: 'optional', what: 'Blocks hunts for a while, or blinds the ghost during one.', howToUse: 'Light it near the ghost. Outside a hunt: blocks hunts ~90s (Spirit ~3 min, Demon ~60s). In a hunt: blinds it for a few seconds.' },
  { id: 'igniter', name: 'Igniter / Lighter', kind: 'optional', what: 'Lights incense, candles and firelights.', howToUse: 'Bring one with every incense.' },
  { id: 'firelight', name: 'Firelight', kind: 'optional', what: 'A candle-style flame.', howToUse: 'Watch for an Onryo blowing it out. A lit flame also blocks Onryo hunts.' },
  { id: 'salt', name: 'Salt', kind: 'optional', what: 'Piles that show where the ghost walks.', howToUse: 'Put piles in doorways. A Wraith never steps in salt.', tiers: [{ tier: 'Tier I', detail: '2 uses' }, { tier: 'Tier II', detail: '3 uses' }, { tier: 'Tier III', detail: '3 uses, slows the ghost in hunts' }] },
  { id: 'pills', name: 'Sanity Medication', kind: 'optional', what: 'Restores sanity.', howToUse: 'Take them to push hunts later. Also clears a Moroi curse.' },
  { id: 'parabolic', name: 'Parabolic Microphone', kind: 'optional', what: 'Picks up paranormal sounds from a distance.', howToUse: 'Sweep it to find the ghost room. Listen for a Banshee scream.' },
  { id: 'sound', name: 'Sound Sensor', kind: 'optional', what: 'Pings the truck map when it hears a sound.', howToUse: 'Use two in different areas to catch The Twins.' },
  { id: 'motion', name: 'Motion Sensor', kind: 'optional', what: 'Lights up when something passes.', howToUse: 'Put it in hallways to track the ghost.' },
  { id: 'photo', name: 'Photo Camera', kind: 'optional', what: 'Takes photos for money and tests.', howToUse: 'Photograph the ghost in an event: a Phantom vanishes.' },
  { id: 'dowsing', name: 'Dowsing Rods', kind: 'optional', isNew: true, what: 'Points toward the Bone.', howToUse: 'Best on large maps. Higher tiers narrow it down, e.g. to the floor.' },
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
