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
    const s = suggestNextEvidence({ freezing: 'found', spiritbox: 'found' }, 2);
    expect(s.length).toBeGreaterThan(0);
    for (const x of s) {
      expect(x.withIt).toBeGreaterThan(0);
      expect(x.without).toBeGreaterThan(0);
    }
  });
});
