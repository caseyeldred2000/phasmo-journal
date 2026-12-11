import { GHOSTS } from './ghosts';

// Behavior questions for when evidence runs out (Nightmare / Insanity, where
// the last evidence is hidden). Answers are written as what you SAW, so both
// sides can cross ghosts out: "saw it" points to a ghost, "watched, it didn't
// happen" rules one out. "Not sure" never changes anything.
// Hints that fooled us in real games ("footsteps felt quiet") stay off this list.

export type Effect = { only?: string[]; rulesOut?: string[] };

export type Question = {
  id: string;
  /** A few words naming the test, for “why was this crossed out?”. */
  short: string;
  ask: string;
  how?: string;
  options: { label: string; effect?: Effect }[];
};


const NOT_SURE = { label: 'Not sure' };

// Ghosts that can show orbs: their own evidence, or the Mimic's fake ones.
const CAN_SHOW_ORBS = GHOSTS.filter((g) => g.evidence.includes('orbs') || g.fakeOrbs).map((g) => g.id);

export const QUESTIONS: Question[] = [
  {
    id: 'mimicOrbs',
    short: 'Orbs on camera',
    ask: 'Mimic check: did you see orbs on a camera in the ghost room?',
    how: 'The Mimic ALWAYS shows orbs, even on Nightmare and with no evidence. Night vision on, lights off, and watch for a couple of minutes.',
    options: [
      { label: 'Saw orbs', effect: { only: CAN_SHOW_ORBS } },
      { label: 'Watched, no orbs', effect: { rulesOut: ['mimic'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'gender',
    short: 'Gender',
    ask: 'Is the ghost male or female?',
    how: 'Check the ghost’s name on the whiteboard in the van, or its model when you see it. Banshee and Dayan are always female.',
    options: [
      { label: 'Male', effect: { rulesOut: ['banshee', 'dayan'] } },
      { label: 'Female' },
      NOT_SURE,
    ],
  },
  {
    id: 'smudge',
    short: 'Smudge test',
    ask: 'Smudge test: after the incense, when did it hunt again?',
    how: 'Only counts if the ghost was confirmed right in the smoke. Time it from when you lit it.',
    options: [
      { label: 'Under 90 seconds', effect: { only: ['demon', 'mimic'] } },
      { label: '90s – 3 minutes', effect: { rulesOut: ['spirit'] } },
      { label: '3+ minutes', effect: { rulesOut: ['demon'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'breakerOff',
    short: 'Breaker off',
    ask: 'Did the ghost turn the breaker (fuse box) OFF?',
    how: 'The whole breaker, not single lights going off.',
    options: [{ label: 'Yes', effect: { rulesOut: ['jinn'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'breakerOn',
    short: 'Breaker back on',
    ask: 'You turned the breaker off. Did the ghost turn it back ON?',
    options: [{ label: 'Yes', effect: { rulesOut: ['hantu'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'breath',
    short: 'Cold breath',
    ask: 'Breaker off, during a hunt: did you see cold breath coming off the ghost?',
    options: [
      { label: 'Saw breath', effect: { only: ['hantu', 'mimic'] } },
      { label: 'Watched, no breath', effect: { rulesOut: ['hantu'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'lightOn',
    short: 'Light on',
    ask: 'Did the ghost ever turn a light ON?',
    options: [{ label: 'Yes', effect: { rulesOut: ['mare'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'lightOff',
    short: 'Light off',
    ask: 'You turned the ghost room light on. Did it switch it straight back off?',
    options: [
      { label: 'Yes, right away', effect: { only: ['mare', 'mimic'] } },
      { label: 'No, it stayed on' },
      NOT_SURE,
    ],
  },
  {
    id: 'salt',
    short: 'Salt',
    ask: 'Did the ghost step in salt?',
    how: 'A flattened pile, or footprints next to it under UV.',
    options: [{ label: 'Yes', effect: { rulesOut: ['wraith'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'photo',
    short: 'Photo',
    ask: 'You photographed the ghost during an event. What happened?',
    options: [
      { label: 'It vanished', effect: { only: ['phantom', 'mimic'] } },
      { label: 'It stayed', effect: { rulesOut: ['phantom'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'sixFinger',
    short: 'Six-finger print',
    ask: 'Did you find a six-finger handprint?',
    options: [{ label: 'Yes', effect: { only: ['obake'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'airball',
    short: 'Airball',
    ask: 'Did you SEE the floating mist ball drift at you (the "airball" event)?',
    how: 'A hiss alone doesn’t count. A ghost hisses when it vanishes after any event.',
    options: [{ label: 'Yes, I saw it', effect: { rulesOut: ['oni'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'dotsEyes',
    short: 'D.O.T.S by eye',
    ask: 'Did you see the D.O.T.S shape with your own eyes, not just on camera?',
    options: [{ label: 'Yes', effect: { rulesOut: ['goryo'] } }, { label: 'Only on camera' }, NOT_SURE],
  },
  {
    id: 'flame',
    short: 'Flame',
    ask: 'Was there a lit flame near the ghost when it tried to hunt?',
    options: [
      { label: 'Flame went out, no hunt', effect: { only: ['onryo', 'mimic'] } },
      { label: 'It hunted anyway', effect: { rulesOut: ['onryo'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'shyRoom',
    short: 'Shy test',
    ask: 'Did it throw things, do an event or hunt while someone was in its room?',
    options: [{ label: 'Yes', effect: { rulesOut: ['shade'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'hide',
    short: 'Hiding spot',
    ask: 'The ghost reached someone’s closet or locker in a hunt. What happened?',
    options: [
      { label: 'Hunt ended instantly', effect: { only: ['aswang'] } },
      { label: 'It killed them / kept going', effect: { rulesOut: ['aswang'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'beeline',
    short: 'Beeline',
    ask: 'In a hunt, did it head straight for a hidden player, then crawl once close?',
    options: [
      { label: 'Yes', effect: { only: ['deogen', 'mimic'] } },
      { label: 'No, it searched around', effect: { rulesOut: ['deogen'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'crawlSprint',
    short: 'Crawl then sprint',
    ask: 'In a hunt, was it crawling while searching, then sprinting once it saw someone?',
    options: [
      { label: 'Yes, huge jump', effect: { only: ['revenant', 'aswang', 'mimic'] } },
      { label: 'Normal speed while searching', effect: { rulesOut: ['revenant'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'sightSpeed',
    short: 'Speed-up on sight',
    ask: 'In a hunt, did it clearly speed up once it saw someone?',
    options: [{ label: 'Yes', effect: { rulesOut: ['deildegast', 'thaye'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'freeze',
    short: 'Freeze test',
    ask: 'In a hunt, when you stopped moving near it, did it slow way down?',
    options: [
      { label: 'Yes', effect: { only: ['dayan', 'mimic'] } },
      { label: 'No, stayed fast', effect: { rulesOut: ['dayan'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'standStill',
    short: 'Stand still',
    ask: 'In a hunt, you stood still in the open with electronics off. Did it walk past you?',
    options: [
      { label: 'Walked past me', effect: { only: ['kormos', 'mimic'] } },
      { label: 'It came for me', effect: { rulesOut: ['kormos'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'flickerSilent',
    short: 'Footsteps',
    ask: 'In a hunt, could you hear its footsteps from far away while your light flickered?',
    options: [
      { label: 'Yes, heard it far off', effect: { rulesOut: ['myling'] } },
      { label: 'Only once it was close' },
      NOT_SURE,
    ],
  },
  {
    id: 'manyThrows',
    short: 'Many throws',
    ask: 'Did several objects get thrown at the exact same moment?',
    options: [{ label: 'Yes', effect: { only: ['poltergeist', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'twoPlaces',
    short: 'Two places',
    ask: 'Did two things happen in rooms far apart at the same moment?',
    how: 'Sound or motion sensors in two areas pinging together is the cleanest way to catch it.',
    options: [{ label: 'Yes', effect: { only: ['twins', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'trapped',
    short: 'Trapped after smudge',
    ask: 'After smudging its room, did all activity stay stuck in that room for about 90s?',
    options: [{ label: 'Yes', effect: { only: ['yurei', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'electronics',
    short: 'Near electronics',
    ask: 'In a hunt, did it suddenly get much faster near switched-on equipment?',
    options: [{ label: 'Yes', effect: { only: ['raiju', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'speedOverTime',
    short: 'Speed over time',
    ask: 'Compare its first hunts to its later ones. Did its speed change?',
    options: [
      { label: 'Got faster', effect: { only: ['moroi', 'gallu', 'obambo', 'mimic'] } },
      { label: 'Got slower', effect: { only: ['thaye', 'deildegast', 'mimic'] } },
      { label: 'About the same', effect: { rulesOut: ['thaye'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'angryGear',
    short: 'Angry at gear',
    ask: 'Right after you used a crucifix, incense or salt, did its next hunt get noticeably faster?',
    options: [{ label: 'Yes', effect: { only: ['gallu', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'moods',
    short: 'Mood swings',
    ask: 'Did it switch between dead quiet and very active about every 2 minutes?',
    options: [{ label: 'Yes', effect: { only: ['obambo', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'deafHunt',
    short: 'Talking in a hunt',
    ask: 'In a hunt, you talked a few meters from it (not in its sight). Did it ignore you?',
    options: [
      { label: 'Ignored me', effect: { only: ['yokai', 'kormos', 'mimic'] } },
      { label: 'It came for me', effect: { rulesOut: ['yokai'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'scream',
    short: 'Scream',
    ask: 'Did you hear a Banshee scream on the parabolic mic?',
    options: [{ label: 'Yes', effect: { only: ['banshee', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
];

/** answers: question id → chosen option index */
export type Answers = Record<string, number>;

function effectOf(q: Question, answers: Answers): Effect | undefined {
  const pick = answers[q.id];
  return pick === undefined ? undefined : q.options[pick]?.effect;
}

function keep(id: string, e: Effect) {
  return (!e.only || e.only.includes(id)) && !(e.rulesOut ?? []).includes(id);
}

export function applyAnswers<T extends { id: string }>(ghosts: T[], answers: Answers): T[] {
  let left = ghosts;
  for (const q of QUESTIONS) {
    const e = effectOf(q, answers);
    if (e) left = left.filter((g) => keep(g.id, e));
  }
  return left;
}

/** Which of these ghosts this one answer crosses out. */
export function crossedOutBy<T extends { id: string }>(q: Question, answers: Answers, ghosts: T[]): T[] {
  const e = effectOf(q, answers);
  return e ? ghosts.filter((g) => !keep(g.id, e)) : [];
}

/** Questions that can still change the answer for these ghosts. */
export function usefulQuestions(ghostIds: string[], answers: Answers): Question[] {
  return QUESTIONS.filter((q) => {
    if (answers[q.id] !== undefined) return true; // keep answered ones visible so they can be changed
    // Skip tests for ghosts that aren't on the list. The Mimic tagging along on
    // another ghost's test (it copies behavior) doesn't count; a test that rules
    // the Mimic itself out does.
    const named = q.options.flatMap((o) => [...(o.effect?.only ?? []).filter((id) => id !== 'mimic'), ...(o.effect?.rulesOut ?? [])]);
    if (!named.some((id) => ghostIds.includes(id))) return false;
    return q.options.some((o) => {
      const e = o.effect;
      if (!e) return false;
      const after = ghostIds.filter((id) => keep(id, e));
      return after.length > 0 && after.length < ghostIds.length;
    });
  });
}
