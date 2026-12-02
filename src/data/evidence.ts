// The seven evidence types, in the order the in-game journal lists them.
export type EvidenceId = 'emf' | 'dots' | 'uv' | 'freezing' | 'orbs' | 'writing' | 'spiritbox';

export type Evidence = {
  id: EvidenceId;
  name: string;
  short: string;
  tool: string;
  how: string;
  tips: string[];
};

export const EVIDENCE: Evidence[] = [
  {
    id: 'emf',
    name: 'EMF Level 5',
    short: 'EMF 5',
    tool: 'EMF Reader',
    how: 'Get a level 5 reading on the EMF Reader.',
    tips: [
      'Hold it near a spot the ghost just touched: a thrown object, a door, a light switch.',
      'Level 2–4 is normal ghost activity. Only a 5 counts.',
    ],
  },
  {
    id: 'dots',
    name: 'D.O.T.S Projector',
    short: 'D.O.T.S.',
    tool: 'D.O.T.S Projector',
    how: 'See a ghostly shape move through the D.O.T.S lights.',
    tips: [
      'Place it in the ghost room where the ghost walks, and watch it on a video camera too.',
      'A Goryo only shows on camera, with nobody in the room.',
    ],
  },
  {
    id: 'uv',
    name: 'Ultraviolet',
    short: 'UV',
    tool: 'UV Light',
    how: 'Find finger, hand, or footprints with the UV Light.',
    tips: [
      'Check doors, light switches, windows and keyboards the ghost touched.',
      'Footprints show in salt piles the ghost stepped in.',
    ],
  },
  {
    id: 'freezing',
    name: 'Freezing Temperatures',
    short: 'Freezing',
    tool: 'Thermometer',
    how: 'Get a reading under 1°C on a Thermometer. Use Celsius.',
    tips: [
      'Anything under 1°C counts: 0.7°C does, 1.0°C doesn’t. Cold (1–5°C) is not evidence.',
      'Set the game to Celsius. The line is 33.8°F, which is easy to misread in Fahrenheit.',
      'Take a few readings: it can bounce around the line.',
    ],
  },
  {
    id: 'orbs',
    name: 'Ghost Orb',
    short: 'Orbs',
    tool: 'Video Camera',
    how: 'See floating orbs on video (camera, video feed, or head gear).',
    tips: [
      'Use night vision and point the camera into the ghost room.',
      'The Mimic always shows fake orbs, even when evidence is hidden.',
    ],
  },
  {
    id: 'writing',
    name: 'Ghost Writing',
    short: 'Writing',
    tool: 'Ghost Writing Book',
    how: 'Have the ghost write in a Ghost Writing Book that has been placed down.',
    tips: ['Put the book on the floor or a table in the ghost room and leave it.'],
  },
  {
    id: 'spiritbox',
    name: 'Spirit Box',
    short: 'Spirit Box',
    tool: 'Spirit Box',
    how: 'Hear a reply on a Spirit Box after asking the ghost a question.',
    tips: [
      'Turn the lights off and stand close to the ghost.',
      'Some ghosts only answer when you are alone.',
    ],
  },
];

export const EVIDENCE_BY_ID: Record<EvidenceId, Evidence> = Object.fromEntries(
  EVIDENCE.map((e) => [e.id, e]),
) as Record<EvidenceId, Evidence>;
