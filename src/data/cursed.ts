// Cursed possessions: how to use each one, step by step.
// Steps can mention a control as {use}, {interact}, {pickup}, {place}, {drop},
// {talk}; the app shows the right button for the player's platform.
// Sources: Playnews cursed possessions guide (Aug 2026), Escapist Ouija list,
// Pro Game Guides / Destructoid Monkey Paw lists, Attack of the Fanboy guide.

export type CursedItem = {
  id: string;
  name: string;
  /** One line: what you'd use it for. */
  goodFor: string;
  cost: string;
  steps: string[];
  /** Exactly what starts a cursed hunt with this item. */
  huntIf: string[];
  safe: string[];
  table?: { title: string; cols: [string, string, string]; rows: [string, string, string][] };
};

export const CURSED_RULES = [
  'Only one cursed possession spawns per contract (none on Insanity by default). On Brownstone, Prison and Sunny Meadows they all spawn in the same room.',
  'Using one ends any setup time, so the ghost can hunt right away.',
  'You need a free hand to carry one. Switching items while holding it drops it.',
  'A cursed hunt gives you only 1 second to hide, ignores sanity, and makes every hunt after it 20 seconds longer.',
  'Only a Tier III crucifix with both charges stops a cursed hunt. Or get everyone out of the house before it starts.',
  'Each one can be photographed for money.',
];

export const CURSED_NEEDS: { need: string; use: string }[] = [
  { need: 'Find the ghost room', use: 'Haunted Mirror, Music Box, Ouija Board' },
  { need: 'Force EMF 5 or UV', use: 'Voodoo Doll, Ouija Board' },
  { need: 'Get a ghost photo', use: 'Summoning Circle, Music Box' },
  { need: 'Survive or escape', use: 'Monkey Paw' },
  { need: 'Remove a wrong evidence', use: 'Monkey Paw ("I wish for knowledge")' },
];

export const CURSED_ITEMS: CursedItem[] = [
  {
    id: 'ouija',
    name: 'Ouija Board',
    goodFor: 'Ask where the ghost is, how old it is, where the Bone is.',
    cost: '5–50% sanity per question',
    steps: [
      'Walk up to the board and press {interact}. The planchette drops when it’s ready.',
      'Ask out loud with {talk}, or pick a question from the on-screen list.',
      'Stand close to an EMF Reader: each answer has a chance to show EMF 5 if the ghost has it.',
      'When you’re done, say “Goodbye” out loud (or pick it) to turn it off.',
    ],
    huntIf: [
      'You walk away while it’s on without saying “Goodbye”.',
      'You ask a question your sanity can’t pay for.',
      'You ask to play hide and seek (that starts a countdown to a cursed hunt).',
    ],
    safe: [
      'Check your sanity first. Take pills before asking the expensive questions.',
      'Never ask about hide and seek unless the team is ready to hide.',
    ],
    table: {
      title: 'Questions and what they cost',
      cols: ['Ask', 'Answer', 'Sanity'],
      rows: [
        ['“Where are you?”', 'The room it’s in', '50%'],
        ['“Where is the Bone?”', 'Room with the Bone', '20%'],
        ['“Are we alone?”', 'Yes / no', '20%'],
        ['“Are you close?”', 'Yes / no', '20%'],
        ['“How old are you?”', 'An age', '5%'],
        ['“How did you die?”', 'Cause of death', '5%'],
        ['“What is my sanity?”', 'Your sanity', '5%'],
        ['“Why are you here?”', 'A reason', '5%'],
        ['“Goodbye”', 'Turns it off', 'Free'],
        ['“Hide and seek”', 'Cursed hunt countdown', 'Free (deadly)'],
      ],
    },
  },
  {
    id: 'mirror',
    name: 'Haunted Mirror',
    goodFor: 'See the ghost’s favorite room live.',
    cost: '7.5% sanity per second, 20% minimum',
    steps: [
      'Free a hand, then press {pickup} to take the mirror.',
      'Press {use} to look into it. It shows the ghost’s favorite room right now.',
      'Look for things you’d recognize: furniture, lights, your own equipment.',
      'Press {use} again to stop as soon as you know the room.',
    ],
    huntIf: ['Your sanity hits 0% while you look.', 'You use it below 20% sanity (it shatters).'],
    safe: [
      'Glance, don’t stare: a few seconds is usually enough.',
      'On maps with look-alike rooms, drop a piece of equipment in the room you suspect, then check whether it shows up in the mirror.',
    ],
  },
  {
    id: 'musicbox',
    name: 'Music Box',
    goodFor: 'Find the ghost by ear, or lure it out for a photo.',
    cost: '2.6% sanity per second within 3 m (about 77% for the whole song)',
    steps: [
      'Free a hand and press {pickup}, then press {use} to play it.',
      'If the ghost is within 20 m it sings along. Follow the singing to its room.',
      'Within 5 m the ghost appears and walks toward the box. Have your photo camera ready.',
      'Press {place} to set it down gently, then step back. Never drop or throw it while it plays.',
    ],
    huntIf: [
      'The ghost reaches the box (within about 1 m).',
      'The ghost walks toward it for more than 5 seconds.',
      'You throw or drop it while it plays.',
      'Your sanity is 0%.',
    ],
    safe: ['Set it down and back away: the sanity drain only hits within 3 m.', 'Know where you’ll hide before you play it.'],
  },
  {
    id: 'voodoo',
    name: 'Voodoo Doll',
    goodFor: 'Make the ghost interact, which can give EMF 5 or UV prints.',
    cost: '5% sanity per pin (10% for the heart)',
    steps: [
      'Free a hand and press {pickup}.',
      'Press {use} to push in a pin. Each pin makes the ghost touch something.',
      'After each pin, check for EMF 5 and UV prints in the ghost room.',
      'For UV: clear throwable items out of the room so it touches doors and light switches instead.',
    ],
    huntIf: ['The heart pin goes in (it’s random).', 'You use it at 0% sanity: every pin goes in at once.'],
    safe: ['Use a few pins, not all ten.', 'It never gives Ghost Writing or Spirit Box evidence.'],
  },
  {
    id: 'tarot',
    name: 'Tarot Cards',
    goodFor: 'A gamble: sanity, a free revive, or trouble.',
    cost: 'Depends on the card',
    steps: ['Free a hand and press {pickup}.', 'Press {use} to draw a card. You get 10 draws.', 'Photograph the deck before you draw: once it’s used up it’s gone.'],
    huntIf: ['You draw Death.'],
    safe: [
      'Never draw during a hunt: you always get The Fool, wasted.',
      'Some decks have no Death card at all, but you can’t tell in advance.',
      'After all 10 cards are drawn, every hunt lasts 20 seconds longer.',
    ],
    table: {
      title: 'The cards',
      cols: ['Card', 'Effect', 'Chance'],
      rows: [
        ['The Tower', 'More ghost activity for 20s', '20%'],
        ['Wheel of Fortune', '+25% or −25% sanity', '20%'],
        ['The Fool', 'Copies another card (does nothing in a hunt)', '17%'],
        ['The Devil', 'Ghost event near the closest player', '10%'],
        ['Death', 'Cursed hunt right away', '10%'],
        ['The Hermit', 'Ghost stuck in its room for 1 min', '10%'],
        ['The Sun', 'Sanity to 100%', '5%'],
        ['The Moon', 'Sanity to 0%', '5%'],
        ['High Priestess', 'Revives a dead player', '2%'],
        ['The Hanged Man', 'Kills whoever drew it', '1%'],
      ],
    },
  },
  {
    id: 'circle',
    name: 'Summoning Circle',
    goodFor: 'A guaranteed ghost photo.',
    cost: '16% sanity per candle (80% for all 5)',
    steps: [
      'Bring a Lighter or Firelight. Hold it lit, look at a candle and press {interact}. Do all 5.',
      'Split the candles between players to share the sanity cost.',
      'On the 5th candle the ghost appears in the middle, frozen for 5 seconds. Take your photo.',
      'Then run and hide: a cursed hunt starts right away.',
    ],
    huntIf: ['Always, 5 seconds after the last candle.', 'Right away if the last candle drops your sanity below 16%.'],
    safe: ['Place a Tier III crucifix in range first: it cancels the hunt and makes this a free photo.', 'Save it for last, after you’ve identified the ghost.'],
  },
  {
    id: 'paw',
    name: 'Monkey Paw',
    goodFor: 'Wishes: escape a hunt, find a hiding spot, remove a wrong evidence.',
    cost: 'Every wish has a catch',
    steps: [
      'Free a hand and press {pickup}.',
      'Say a wish out loud with {talk} exactly as written below, or pick it from the on-screen list.',
      'A finger curls when the wish is granted. Each wish works once per paw.',
      'You get 5 wishes (3–4 on higher reward multipliers).',
    ],
    huntIf: ['“I wish to see the ghost”, “I wish to trap the ghost” and “I wish for knowledge” all start a hunt.'],
    safe: ['In multiplayer the catch only hits whoever made the wish.', '“I wish to leave” works even during a hunt.'],
    table: {
      title: 'Wishes',
      cols: ['Say', 'You get', 'The catch'],
      rows: [
        ['“I wish to leave”', 'All exit doors unlock, even in a hunt', 'Slowed with blurry vision for a few seconds'],
        ['“I wish to be safe”', 'Opens the nearest blocked hiding spot', 'Lights break; the ghost can hear you from anywhere'],
        ['“I wish for sanity”', 'Your sanity set to 50%', 'Sanity drains 1.5× faster after'],
        ['“I wish for knowledge”', 'Removes one wrong evidence from your journal', 'Hunt starts near you; you see and hear worse'],
        ['“I wish to see the ghost”', 'The ghost shows itself', 'Blurry vision, then a hunt'],
        ['“I wish to trap the ghost”', 'Ghost locked in its room for 1 min', 'Doors lock, then a hunt'],
        ['“I wish for activity”', 'Much more ghost activity for ~2 min', 'Breaker breaks for good; exit locks for 2 min'],
        ['“I wish for life”', 'Revives a dead friend', '50% chance you die'],
        ['“I wish for [sun, rain, snow, fog, clear sky]”', 'Changes the weather (cold slows a Hantu)', '−25% sanity'],
        ['“I wish for anything”', 'A random wish', 'That wish’s catch'],
      ],
    },
  },
];
