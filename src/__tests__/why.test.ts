/// <reference types="jest" />
import { GHOSTS, GHOST_BY_ID } from '../data/ghosts';
import { QUESTIONS } from '../data/questions';
import { remainingGhosts, type Marks } from '../lib/filter';
import { clock, elapsed, smudgeVerdict } from '../lib/timers';
import { nearMisses, whyRuledOut } from '../lib/why';

describe('why a ghost is crossed out', () => {
  test('every crossed-out ghost gets a reason, and ghosts still in play get none', () => {
    const cases: { marks: Marks; shown: number; answers: Record<string, number> }[] = [
      { marks: { orbs: 'found', uv: 'found' }, shown: 3, answers: {} },
      { marks: { emf: 'ruled', writing: 'found' }, shown: 2, answers: {} },
      { marks: { orbs: 'ruled' }, shown: 1, answers: { gender: 0 } },
      { marks: { spiritbox: 'found', freezing: 'found', uv: 'found' }, shown: 2, answers: {} },
      { marks: {}, shown: 0, answers: { salt: 0, lightOn: 0 } },
    ];
    for (const c of cases) {
      const left = new Set(remainingGhosts(c.marks, c.shown).map((g) => g.id));
      for (const g of GHOSTS) {
        const why = whyRuledOut(g, c.marks, c.shown, c.answers);
        if (left.has(g.id)) {
          // Still fits the evidence: only an answer can cross it out.
          if (why !== null) expect(why).toMatch(/: /);
        } else {
          expect(why).not.toBeNull();
        }
      }
    }
  });

  test('evidence the ghost never has', () => {
    expect(whyRuledOut(GHOST_BY_ID.banshee, { writing: 'found' }, 3, {})).toBe('Never shows Writing');
  });

  test('the Mimic always shows orbs', () => {
    expect(whyRuledOut(GHOST_BY_ID.mimic, { orbs: 'ruled' }, 3, {})).toBe('Always shows Orbs');
  });

  test('ruling out a ghost’s own evidence', () => {
    expect(whyRuledOut(GHOST_BY_ID.banshee, { orbs: 'ruled' }, 3, {})).toBe('Orbs ruled out');
    // On Nightmare one of its three can be hidden, so one ruled out is fine...
    expect(whyRuledOut(GHOST_BY_ID.banshee, { orbs: 'ruled' }, 2, {})).toBeNull();
    // ...but not two.
    expect(whyRuledOut(GHOST_BY_ID.banshee, { orbs: 'ruled', uv: 'ruled' }, 2, {})).toBe('UV & Orbs ruled out');
  });

  test('more evidence than the difficulty shows', () => {
    expect(whyRuledOut(GHOST_BY_ID.banshee, { orbs: 'found', uv: 'found', dots: 'found' }, 2, {})).toBe('Only 2 evidence show here');
  });

  test('an answer names the test and what you saw', () => {
    expect(whyRuledOut(GHOST_BY_ID.banshee, {}, 3, { gender: 0 })).toBe('Gender: Male');
    expect(whyRuledOut(GHOST_BY_ID.wraith, {}, 3, { salt: 0 })).toBe('Salt: Yes');
  });

  test('every question has a short name', () => {
    for (const q of QUESTIONS) expect(q.short.length).toBeGreaterThan(2);
  });
});

describe('when no ghost fits', () => {
  test('suggests which mark to double-check', () => {
    // EMF 5 + Ghost Orbs + Ghost Writing + Freezing: no ghost has all four.
    const marks: Marks = { emf: 'found', orbs: 'found', writing: 'found', freezing: 'found' };
    expect(remainingGhosts(marks, 3)).toHaveLength(0);
    const misses = nearMisses(marks, 3);
    expect(misses.length).toBeGreaterThan(0);
    for (const m of misses) {
      const without = { ...marks };
      delete without[m.evidence.id];
      expect(remainingGhosts(without, 3).map((g) => g.id)).toEqual(m.ghosts.map((g) => g.id));
    }
  });
});

describe('timers', () => {
  test('clock formatting', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(65)).toBe('1:05');
    expect(clock(181.9)).toBe('3:01');
  });

  test('elapsed counts to now, or to the stop time', () => {
    expect(elapsed(null, null, 5000)).toBeNull();
    expect(elapsed(1000, null, 62_000)).toBe(61);
    expect(elapsed(1000, 31_000, 99_000)).toBe(30);
  });

  test('smudge verdicts follow the 60 / 90 / 180 second rules', () => {
    expect(smudgeVerdict(75, true)).toMatch(/Demon/);
    expect(smudgeVerdict(120, true)).toMatch(/not a Spirit/);
    expect(smudgeVerdict(200, true)).toMatch(/Spirit/);
    expect(smudgeVerdict(30, false)).toMatch(/Waiting/);
    expect(smudgeVerdict(95, false)).toMatch(/Past 1:30/);
  });
});
