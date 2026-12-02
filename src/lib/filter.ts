import { EVIDENCE, type EvidenceId } from '../data/evidence';
import { GHOSTS, type Ghost } from '../data/ghosts';

export type Mark = 'none' | 'found' | 'ruled';
export type Marks = Partial<Record<EvidenceId, Mark>>;

/**
 * Can this ghost still be the one, given what the team marked?
 * `shown` = how many of the ghost's 3 evidence the difficulty lets you find (3, 2, 1 or 0).
 */
export function ghostFits(ghost: Ghost, marks: Marks, shown: number): boolean {
  const hidden = 3 - shown;
  let realFound = 0;
  let ruledOnGhost = 0;

  for (const e of EVIDENCE) {
    const mark = marks[e.id] ?? 'none';
    const has = ghost.evidence.includes(e.id);
    const isFakeOrb = ghost.fakeOrbs === true && e.id === 'orbs';

    if (mark === 'found') {
      if (has) realFound++;
      else if (!isFakeOrb) return false;
    } else if (mark === 'ruled') {
      // The Mimic's orbs always show, so no orbs means no Mimic.
      if (isFakeOrb) return false;
      if (has) {
        // Guaranteed evidence can't be the hidden one.
        if (shown > 0 && ghost.guaranteed === e.id) return false;
        ruledOnGhost++;
      }
    }
  }

  if (realFound > shown) return false;
  if (ruledOnGhost > hidden) return false;
  return true;
}

export function remainingGhosts(marks: Marks, shown: number): Ghost[] {
  return GHOSTS.filter((g) => ghostFits(g, marks, shown));
}

/** Evidence still worth checking, best splitter first. */
export function suggestNextEvidence(marks: Marks, shown: number) {
  const left = remainingGhosts(marks, shown);
  if (left.length < 2) return [];
  // On Nightmare/Insanity the last evidence is hidden: once you have what the
  // difficulty allows, there is no more evidence to find, only behavior tests.
  if (foundCount(marks) >= shown) return [];
  return EVIDENCE.filter((e) => (marks[e.id] ?? 'none') === 'none')
    .map((e) => {
      const withIt = left.filter((g) => g.evidence.includes(e.id) || (g.fakeOrbs && e.id === 'orbs')).length;
      return { evidence: e, withIt, without: left.length - withIt };
    })
    .filter((s) => s.withIt > 0 && s.without > 0)
    .sort((a, b) => Math.abs(a.withIt - a.without) - Math.abs(b.withIt - b.without));
}

export function foundCount(marks: Marks) {
  return EVIDENCE.filter((e) => marks[e.id] === 'found').length;
}

export function cycleMark(m: Mark | undefined): Mark {
  if (m === 'found') return 'ruled';
  if (m === 'ruled') return 'none';
  return 'found';
}
