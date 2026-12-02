// "First Contract": a step-by-step walkthrough for new players.
export type LearnStep = {
  title: string;
  intro: string;
  doThis: string[];
  tip?: string;
};

export const FIRST_CONTRACT: LearnStep[] = [
  {
    title: 'Before you leave the truck',
    intro: 'Your job: find out which of 30 ghosts is haunting the house, mark it in your journal, and get out alive.',
    doThis: [
      'Bring all 7 evidence tools: EMF Reader, Spirit Box, D.O.T.S Projector, Ghost Writing Book, Thermometer, UV Light, Video Camera.',
      'Add a Flashlight for everyone, plus a Crucifix, Incense with a Lighter, Salt and Sanity Medication.',
      'Pick your difficulty. Start on Amateur: you get 5 minutes before the ghost can hunt.',
    ],
    tip: 'Phasmo Journal: set the difficulty on the Evidence page so the ghost list knows how many evidence can show.',
  },
  {
    title: 'Find the ghost room',
    intro: 'The ghost has a favorite room. Most evidence only shows up there.',
    doThis: [
      'Walk room to room with the Thermometer. The coldest room is usually the one.',
      'Watch the EMF Reader and listen for noises.',
      'Put Salt in doorways: footprints tell you where it walks.',
    ],
  },
  {
    title: 'Set up your evidence',
    intro: 'Drop your tools in the ghost room and give them time.',
    doThis: [
      'Ghost Writing Book on the floor or a table.',
      'D.O.T.S Projector where the ghost walks, with a Video Camera pointed at the room (night vision on).',
      'Check doors and light switches with the UV Light after the ghost touches them.',
      'Lights off, then ask questions on the Spirit Box.',
      'Watch the Thermometer for anything under 1°C (set the game to Celsius).',
    ],
    tip: 'Not sure which button places or drops things? Gear → Controls shows every button for PC, Xbox and PlayStation.',
  },
  {
    title: 'Mark your journal',
    intro: 'Every piece of evidence you confirm crosses ghosts off the list.',
    doThis: [
      'Tap evidence once when you find it.',
      'Tap twice when you’re sure it’s NOT there (you tested for a while and nothing).',
      'Each ghost has exactly 3 evidence. On Nightmare, one of them stays hidden.',
    ],
    tip: 'The Mimic always shows fake Ghost Orbs. If orbs show up, keep the Mimic in mind.',
  },
  {
    title: 'When a hunt starts',
    intro: 'Your flashlight flickers, lights flicker and the front door locks. The ghost is trying to kill someone.',
    doThis: [
      'Run and hide: a closet, a locker, or behind a door you can close.',
      'Break line of sight: turn corners, don’t run in a straight line.',
      'Turn off electronics in your hand, and stop talking. Ghosts hear voices and see active gear.',
      'Wait until the flickering stops and the door unlocks.',
    ],
    tip: 'A Crucifix placed in the ghost room BEFORE a hunt can stop it from starting. Once a hunt starts, it does nothing.',
  },
  {
    title: 'Narrow it down',
    intro: 'Two evidence usually leaves 3–5 ghosts. Now you test.',
    doThis: [
      'Open a ghost’s page and run its "hard tests": the salt test, the smudge timer, the breaker test, the photo test.',
      'Count how often it hunts. Constant hunting leans Demon, almost never leans Shade.',
      'Don’t decide on a feeling ("it seemed fast"). Hard tests beat hunches.',
    ],
  },
  {
    title: 'Lock it in and leave',
    intro: 'Pick the ghost in your in-game journal, grab your gear and get back to the truck.',
    doThis: [
      'Select the ghost on the Evidence page of the in-game journal.',
      'Pick up your equipment on the way out, or you lose it.',
      'Leave the truck to end the contract.',
    ],
  },
];

export const GLOSSARY: { term: string; meaning: string }[] = [
  { term: 'Hunt', meaning: 'The ghost actively tries to kill a player. Lights flicker and the exit locks.' },
  { term: 'Grace period', meaning: 'The first seconds of a hunt when the ghost can’t see you yet. Use it to hide.' },
  { term: 'Sanity', meaning: 'Drops in the dark and near the ghost. The lower it is, the sooner the ghost hunts.' },
  { term: 'Smudging', meaning: 'Lighting incense near the ghost. Blocks hunts for a while, or blinds it during one.' },
  { term: 'Favorite room', meaning: 'Where the ghost spends most of its time. Most evidence shows up here.' },
  { term: 'Cursed hunt', meaning: 'A hunt caused by a cursed possession. Only 1 second to hide.' },
  { term: 'Hard test', meaning: 'A test that proves or rules out a ghost, like salt for a Wraith.' },
  { term: 'Soft tell', meaning: 'A hint that can fool you, like footsteps that "sound quiet".' },
];
