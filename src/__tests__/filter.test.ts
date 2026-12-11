/// <reference types="jest" />
import { ghostFits, remainingGhosts, suggestNextEvidence } from '../lib/filter';
import { GHOSTS, GHOST_BY_ID } from '../data/ghosts';
import { EVIDENCE } from '../data/evidence';

const names = (list: { name: string }[]) => list.map((g) => g.name).sort();

describe('game data', () => {
  test('30 ghosts, each with 3 distinct evidence', () => {
    expect(GHOSTS).toHaveLength(30);
    for (const g of GHOSTS) expect(new Set(g.evidence).size).toBe(3);
  });

  test('no two ghosts share the same evidence set', () => {
    const keys = GHOSTS.map((g) => [...g.evidence].sort().join(','));
    expect(new Set(keys).size).toBe(30);
  });

  test('every evidence type is used 12–14 times (matches published counts)', () => {
    for (const e of EVIDENCE) {
      const n = GHOSTS.filter((g) => g.evidence.includes(e.id)).length;
      expect(n).toBeGreaterThanOrEqual(12);
      expect(n).toBeLessThanOrEqual(14);
    }
  });

  test('confusedWith points at real ghosts', () => {
    for (const g of GHOSTS) for (const id of g.confusedWith) expect(GHOST_BY_ID[id]).toBeDefined();
  });

  test('guaranteed evidence is one of the ghost’s own', () => {
    for (const g of GHOSTS) if (g.guaranteed) expect(g.evidence).toContain(g.guaranteed);
  });
});

describe('filter', () => {
  test('nothing marked: all 30', () => {
    expect(remainingGhosts({}, 3)).toHaveLength(30);
  });

  test('Nightmare, Freezing + Spirit Box: Moroi, Onryo, Mimic, Twins', () => {
    expect(names(remainingGhosts({ freezing: 'found', spiritbox: 'found' }, 2))).toEqual(
      ['Moroi', 'Onryo', 'The Mimic', 'The Twins'],
    );
  });

  test('Professional, Writing + D.O.T.S. + Orbs: Thaye only', () => {
    expect(names(remainingGhosts({ writing: 'found', dots: 'found', orbs: 'found' }, 3))).toEqual(['Thaye']);
  });

  test('Mimic: fake orbs + its 3 real evidence still fits', () => {
    const marks = { spiritbox: 'found', freezing: 'found', uv: 'found', orbs: 'found' } as const;
    expect(names(remainingGhosts(marks, 3))).toEqual(['The Mimic']);
  });

  test('Mimic: orbs ruled out removes it', () => {
    expect(ghostFits(GHOST_BY_ID.mimic, { orbs: 'ruled' }, 2)).toBe(false);
  });

  test('Nightmare allows one ruled-out evidence on the ghost', () => {
    expect(ghostFits(GHOST_BY_ID.jinn, { emf: 'ruled' }, 2)).toBe(true);
    expect(ghostFits(GHOST_BY_ID.jinn, { emf: 'ruled', uv: 'ruled' }, 2)).toBe(false);
  });

  test('Professional: any ruled-out evidence on the ghost removes it', () => {
    expect(ghostFits(GHOST_BY_ID.jinn, { emf: 'ruled' }, 3)).toBe(false);
  });

  test('guaranteed evidence ruled out removes the ghost on Nightmare', () => {
    expect(ghostFits(GHOST_BY_ID.hantu, { freezing: 'ruled' }, 2)).toBe(false);
    expect(ghostFits(GHOST_BY_ID.jinn, { freezing: 'ruled' }, 2)).toBe(true);
  });

  test('too much evidence for the difficulty: nothing fits', () => {
    expect(remainingGhosts({ emf: 'found', uv: 'found', freezing: 'found' }, 2)).toHaveLength(0);
  });

  test('suggestions split the remaining ghosts', () => {
    const s = suggestNextEvidence({ freezing: 'found', spiritbox: 'found' }, 3);
    expect(s.length).toBeGreaterThan(0);
    for (const x of s) {
      expect(x.withIt).toBeGreaterThan(0);
      expect(x.without).toBeGreaterThan(0);
    }
  });
});

import { applyAnswers, usefulQuestions, QUESTIONS } from '../data/questions';
import { foundCount } from '../lib/filter';

describe('Nightmare questions', () => {
  test('no "check next" once you have all the evidence the difficulty allows', () => {
    const marks = { freezing: 'found', spiritbox: 'found' } as const;
    expect(foundCount(marks)).toBe(2);
    expect(suggestNextEvidence(marks, 2)).toEqual([]); // Nightmare: third is hidden
    expect(suggestNextEvidence(marks, 3).length).toBeGreaterThan(0); // Professional: keep looking
  });

  test('questions only point at real ghosts', () => {
    for (const q of QUESTIONS)
      for (const o of q.options)
        for (const id of [...(o.effect?.only ?? []), ...(o.effect?.rulesOut ?? [])]) expect(GHOST_BY_ID[id]).toBeDefined();
  });

  test('UV + Freezing on Nightmare: breaker and smudge questions split them', () => {
    const left = remainingGhosts({ uv: 'found', freezing: 'found' }, 2);
    expect(names(left)).toEqual(['Demon', 'Hantu', 'Jinn', 'The Mimic']);
    const qs = usefulQuestions(left.map((g) => g.id), {}).map((q) => q.id);
    expect(qs).toEqual(expect.arrayContaining(['smudge', 'breakerOff', 'breakerOn', 'breath']));
    expect(qs).not.toContain('salt'); // no Wraith left, so salt can't help
    expect(qs).not.toContain('photo'); // no Phantom left
    expect(qs).not.toContain('flame'); // no Onryo left
    // Breaker turned back on: not Hantu. Turned off earlier: not Jinn.
    expect(names(applyAnswers(left, { breakerOn: 0, breakerOff: 0 }))).toEqual(['Demon', 'The Mimic']);
  });

  test('a male ghost is never a Banshee or Dayan (both always female)', () => {
    const left = remainingGhosts({ orbs: 'found' }, 2);
    const qs = usefulQuestions(left.map((g) => g.id), {}).map((q) => q.id);
    expect(qs).toContain('gender');
    const after = names(applyAnswers(left, { gender: 0 }));
    expect(after).not.toContain('Banshee');
    expect(after).not.toContain('Dayan');
    expect(applyAnswers(left, { gender: 1 })).toHaveLength(left.length); // female rules nothing out
  });

  test('"Not sure" never rules anything out', () => {
    const left = remainingGhosts({ uv: 'found', freezing: 'found' }, 2);
    const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options.length - 1]));
    expect(QUESTIONS.every((q) => q.options[q.options.length - 1].label === 'Not sure')).toBe(true);
    expect(applyAnswers(left, answers)).toHaveLength(left.length);
  });

  test('"watched, it didn’t happen" answers cross ghosts out too', () => {
    const left = remainingGhosts({ uv: 'found', freezing: 'found' }, 2);
    const breathIdx = QUESTIONS.find((q) => q.id === 'breath')!.options.findIndex((o) => o.label === 'Watched, no breath');
    expect(names(applyAnswers(left, { breath: breathIdx }))).toEqual(['Demon', 'Jinn', 'The Mimic']);
  });

  test('every Nightmare evidence pair gets at least 2 useful questions', () => {
    for (let i = 0; i < EVIDENCE.length; i++)
      for (let j = i + 1; j < EVIDENCE.length; j++) {
        const left = remainingGhosts({ [EVIDENCE[i].id]: 'found', [EVIDENCE[j].id]: 'found' } as any, 2);
        const qs = usefulQuestions(left.map((g) => g.id), {});
        expect([EVIDENCE[i].short, EVIDENCE[j].short, qs.length >= 2]).toEqual([EVIDENCE[i].short, EVIDENCE[j].short, true]);
      }
  });
});

describe('harder difficulties', () => {
  test('every ghost has a question that rules it in or out, the Mimic included', () => {
    const named = new Set(QUESTIONS.flatMap((q) => q.options.flatMap((o) => [...(o.effect?.only ?? []).filter((id) => id !== 'mimic'), ...(o.effect?.rulesOut ?? [])])));
    const missing = GHOSTS.filter((g) => !named.has(g.id)).map((g) => g.name);
    expect(missing).toEqual([]);
  });

  test('Insanity: one evidence found still gets 3+ questions', () => {
    for (const e of EVIDENCE) {
      const left = remainingGhosts({ [e.id]: 'found' } as any, 1);
      expect([e.short, usefulQuestions(left.map((g) => g.id), {}).length >= 3]).toEqual([e.short, true]);
    }
  });

  test('No evidence: all 30 possible, orbs mean the Mimic', () => {
    expect(remainingGhosts({}, 0)).toHaveLength(30);
    expect(names(remainingGhosts({ orbs: 'found' }, 0))).toEqual(['The Mimic']);
    expect(remainingGhosts({ emf: 'found' }, 0)).toHaveLength(0);
    expect(usefulQuestions(GHOSTS.map((g) => g.id), {}).length).toBe(QUESTIONS.length);
  });
});

describe('Mimic check', () => {
  const idx = (label: string) => QUESTIONS[0].options.findIndex((o) => o.label === label);

  test('Nightmare Freezing + Spirit Box: orbs split the Mimic off', () => {
    const left = remainingGhosts({ freezing: 'found', spiritbox: 'found' }, 2);
    expect(usefulQuestions(left.map((g) => g.id), {}).map((q) => q.id)).toContain('mimicOrbs');
    expect(names(applyAnswers(left, { mimicOrbs: idx('Watched, no orbs') }))).toEqual(['Moroi', 'Onryo', 'The Twins']);
    // Orbs seen: only ghosts that can show orbs stay (Onryo's are its hidden evidence).
    expect(names(applyAnswers(left, { mimicOrbs: idx('Saw orbs') }))).toEqual(['Onryo', 'The Mimic']);
  });

  test('No evidence: "no orbs" rules out only the Mimic', () => {
    expect(applyAnswers(remainingGhosts({}, 0), { mimicOrbs: idx('Watched, no orbs') })).toHaveLength(29);
  });
});

import { CONTROLS, TOOLS } from '../data/gear';
import { CURSED_ITEMS } from '../data/cursed';

describe('button placeholders', () => {
  test('every {button} in gear and cursed steps is a real control', () => {
    const ids = new Set(CONTROLS.map((c) => c.id as string));
    const steps = [...TOOLS.flatMap((t) => t.steps), ...CURSED_ITEMS.flatMap((c) => c.steps)];
    const bad = steps.flatMap((s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1])).filter((k) => !ids.has(k));
    expect(bad).toEqual([]);
  });

  test('all 7 cursed possessions have steps and hunt triggers', () => {
    expect(CURSED_ITEMS).toHaveLength(7);
    for (const c of CURSED_ITEMS) {
      expect(c.steps.length).toBeGreaterThan(1);
      expect(c.huntIf.length).toBeGreaterThan(0);
    }
  });
});
