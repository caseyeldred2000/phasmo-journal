// Behavior questions for when evidence runs out (Nightmare / Insanity, where
// the last evidence is hidden). Only HARD tests live here: each answer either
// rules ghosts out or proves one. Hints like "footsteps felt quiet" stay on the
// ghost pages, because they fooled us in real games.

export type Effect = { only?: string[]; rulesOut?: string[] };

export type Question = {
  id: string;
  ask: string;
  how?: string;
  options: { label: string; effect?: Effect }[];
};

const NOT_SURE = { label: 'Not sure' };

export const QUESTIONS: Question[] = [
  {
    id: 'smudge90',
    ask: 'After a smudge, did it hunt again in under 90 seconds?',
    how: 'Only counts if the ghost was confirmed right in the smoke. Time it from when you lit the incense.',
    options: [{ label: 'Yes', effect: { only: ['demon', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'breakerOff',
    ask: 'Did the ghost turn the breaker (fuse box) OFF?',
    how: 'The whole breaker, not single lights going off.',
    options: [{ label: 'Yes', effect: { rulesOut: ['jinn'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'breakerOn',
    ask: 'After you turned the breaker off, did the ghost turn it back ON?',
    options: [{ label: 'Yes', effect: { rulesOut: ['hantu'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'breath',
    ask: 'With the breaker off, did you see cold breath coming off the ghost in a hunt?',
    options: [{ label: 'Yes', effect: { only: ['hantu', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'salt',
    ask: 'Did the ghost step in salt?',
    how: 'A flattened pile, or footprints next to it under UV.',
    options: [{ label: 'Yes', effect: { rulesOut: ['wraith'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'photo',
    ask: 'You took a photo of the ghost during an event. What happened?',
    options: [
      { label: 'It vanished', effect: { only: ['phantom', 'mimic'] } },
      { label: 'It stayed', effect: { rulesOut: ['phantom'] } },
      NOT_SURE,
    ],
  },
  {
    id: 'sixFinger',
    ask: 'Did you find a six-finger handprint?',
    options: [{ label: 'Yes', effect: { only: ['obake'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'airball',
    ask: 'Did you SEE the floating mist ball drift at you (the "airball" event)?',
    how: 'A hiss alone doesn’t count. A ghost hisses when it vanishes after any event.',
    options: [{ label: 'Yes, I saw it', effect: { rulesOut: ['oni'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'dotsEyes',
    ask: 'Did you see the D.O.T.S shape with your own eyes, not just on camera?',
    options: [{ label: 'Yes', effect: { rulesOut: ['goryo'] } }, { label: 'Only on camera' }, NOT_SURE],
  },
  {
    id: 'flame',
    ask: 'Did a hunt attempt blow out a nearby flame instead of starting?',
    options: [{ label: 'Yes', effect: { only: ['onryo', 'mimic'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'hideEnd',
    ask: 'Did a hunt end the instant the ghost reached someone’s closet or locker?',
    options: [{ label: 'Yes', effect: { only: ['aswang'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'sightSpeed',
    ask: 'In a hunt, did it clearly speed up once it saw someone?',
    options: [{ label: 'Yes', effect: { rulesOut: ['deildegast', 'thaye'] } }, { label: 'No' }, NOT_SURE],
  },
  {
    id: 'scream',
    ask: 'Did you hear a Banshee scream on the parabolic mic?',
    options: [{ label: 'Yes', effect: { only: ['banshee'] } }, { label: 'No' }, NOT_SURE],
  },
];

/** answers: question id → chosen option index */
export type Answers = Record<string, number>;

export function applyAnswers<T extends { id: string }>(ghosts: T[], answers: Answers): T[] {
  let left = ghosts;
  for (const q of QUESTIONS) {
    const pick = answers[q.id];
    const effect = pick === undefined ? undefined : q.options[pick]?.effect;
    if (!effect) continue;
    if (effect.only) left = left.filter((g) => effect.only!.includes(g.id));
    if (effect.rulesOut) left = left.filter((g) => !effect.rulesOut!.includes(g.id));
  }
  return left;
}

/** Questions that can still change the answer for these ghosts. */
export function usefulQuestions(ghostIds: string[], answers: Answers): Question[] {
  return QUESTIONS.filter((q) => {
    if (answers[q.id] !== undefined) return true; // keep answered ones visible so they can be changed
    // Skip tests for ghosts that aren't on the list (the Mimic copying them doesn't count).
    const named = q.options.flatMap((o) => [...(o.effect?.only ?? []), ...(o.effect?.rulesOut ?? [])]).filter((id) => id !== 'mimic');
    if (!named.some((id) => ghostIds.includes(id))) return false;
    return q.options.some((o) => {
      const e = o.effect;
      if (!e) return false;
      const after = ghostIds.filter((id) => (!e.only || e.only.includes(id)) && !(e.rulesOut ?? []).includes(id));
      return after.length > 0 && after.length < ghostIds.length;
    });
  });
}
