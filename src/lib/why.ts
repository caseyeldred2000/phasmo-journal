import { EVIDENCE, type Evidence } from '../data/evidence';
import type { Ghost } from '../data/ghosts';
import { QUESTIONS, type Answers } from '../data/questions';
import { remainingGhosts, type Mark, type Marks } from './filter';

/**
 * A few words on why this ghost is crossed off, or null if it still fits.
 * Mirrors ghostFits() in filter.ts, then the question answers, in that order.
 */
export function whyRuledOut(ghost: Ghost, marks: Marks, shown: number, answers: Answers): string | null {
  return evidenceReason(ghost, marks, shown) ?? answerReason(ghost, answers);
}

function evidenceReason(ghost: Ghost, marks: Marks, shown: number): string | null {
  const hidden = 3 - shown;
  let realFound = 0;
  const ruledOwn: Evidence[] = [];

  for (const e of EVIDENCE) {
    const mark = marks[e.id] ?? 'none';
    const has = ghost.evidence.includes(e.id);
    const isFakeOrb = ghost.fakeOrbs === true && e.id === 'orbs';

    if (mark === 'found') {
      if (has) realFound++;
      else if (!isFakeOrb) return `Never shows ${e.short}`;
    } else if (mark === 'ruled') {
      if (isFakeOrb) return 'Always shows Orbs';
      if (has) {
        if (shown > 0 && ghost.guaranteed === e.id) return `Always shows ${e.short}`;
        ruledOwn.push(e);
      }
    }
  }

  if (realFound > shown) return `Only ${shown} evidence show here`;
  if (ruledOwn.length > hidden) return `${ruledOwn.map((e) => e.short).join(' & ')} ruled out`;
  return null;
}

function answerReason(ghost: Ghost, answers: Answers): string | null {
  for (const q of QUESTIONS) {
    const pick = answers[q.id];
    if (pick === undefined) continue;
    const option = q.options[pick];
    const e = option?.effect;
    if (!e) continue;
    const kept = (!e.only || e.only.includes(ghost.id)) && !(e.rulesOut ?? []).includes(ghost.id);
    if (!kept) return `${q.short}: ${option.label}`;
  }
  return null;
}

export type NearMiss = { evidence: Evidence; mark: Mark; ghosts: Ghost[] };

/**
 * When no ghost fits the evidence: which ghosts WOULD fit if one mark were a
 * mistake. Grouped by the mark to double-check, most likely first.
 */
export function nearMisses(marks: Marks, shown: number): NearMiss[] {
  const out: NearMiss[] = [];
  for (const e of EVIDENCE) {
    const mark = marks[e.id];
    if (!mark || mark === 'none') continue;
    const without: Marks = { ...marks };
    delete without[e.id];
    const ghosts = remainingGhosts(without, shown);
    if (ghosts.length) out.push({ evidence: e, mark, ghosts });
  }
  return out.sort((a, b) => a.ghosts.length - b.ghosts.length);
}
