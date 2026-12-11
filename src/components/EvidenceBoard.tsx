import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { EvidenceId } from '../data/evidence';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Chip, Columns, H2, Small } from './Journal';
import { GHOST_THUMB } from '../data/art';
import { EVIDENCE } from '../data/evidence';
import { DIFFICULTIES } from '../data/gear';
import { GHOSTS, type HuntPace } from '../data/ghosts';
import { applyAnswers, crossedOutBy, usefulQuestions, type Answers } from '../data/questions';
import { foundCount, remainingGhosts, suggestNextEvidence, type Marks } from '../lib/filter';
import { success, tick, warning } from '../lib/haptics';
import { noteSolved } from '../lib/review';
import { colors, fonts } from '../lib/theme';
import { nearMisses, whyRuledOut } from '../lib/why';

const PACES: { id: HuntPace; label: string }[] = [
  { id: 'early', label: 'Hunts a lot' },
  { id: 'normal', label: 'Normal' },
  { id: 'late', label: 'Hardly hunts' },
];

export type EvidenceBoardProps = {
  marks: Marks;
  shown: number;
  difficultyId: string;
  pace: HuntPace | null;
  onToggle: (id: EvidenceId) => void;
  onDifficulty: (id: string) => void;
  onPace: (p: HuntPace | null) => void;
  answers: Answers;
  onAnswer: (questionId: string, option: number | null) => void;
  /** Hunt counter and smudge timer, shown under the evidence. */
  tools?: ReactNode;
};

/** The shared evidence page: used solo and inside Squad rooms. */
export function EvidenceBoard({ marks, shown, difficultyId, pace, onToggle, onDifficulty, onPace, answers, onAnswer, tools }: EvidenceBoardProps) {
  const toggle = onToggle;
  const setDifficulty = onDifficulty;
  const setPace = onPace;
  const byEvidence = remainingGhosts(marks, shown);
  const left = applyAnswers(byEvidence, answers);
  const leftIds = new Set(left.map((g) => g.id));
  const found = foundCount(marks);
  const evidenceDone = byEvidence.length > 1 && found >= shown && shown < 3 && shown > 0;
  const questions = byEvidence.length > 1
    ? usefulQuestions(byEvidence.map((g) => g.id), answers).filter((q) => !(q.id === 'mimicOrbs' && marks.orbs && answers[q.id] === undefined))
    : [];
  const showQuestions = questions.length > 0 && (shown < 3 || (!suggestNextEvidence(marks, shown).length && left.length > 1));
  const next = suggestNextEvidence(marks, shown)[0];
  const mimicWarn = marks.orbs === 'found' && leftIds.has('mimic') && left.length > 1;
  const paceMatches = pace ? left.filter((g) => g.pace === pace) : [];
  const [showWhy, setShowWhy] = useState(false);
  const noMatch = byEvidence.length === 0;
  const misses = noMatch ? nearMisses(marks, shown).slice(0, 3) : [];
  const fitsOnPro = noMatch && shown < 3 ? remainingGhosts(marks, 3) : [];

  // The moment the journal lands on one ghost (or nothing fits), give a nudge.
  const solvedId = left.length === 1 ? left[0].id : null;
  const prev = useRef({ solvedId, noMatch });
  useEffect(() => {
    if (solvedId && solvedId !== prev.current.solvedId) {
      success();
      noteSolved();
    } else if (noMatch && !prev.current.noMatch) {
      warning();
    }
    prev.current = { solvedId, noMatch };
  }, [solvedId, noMatch]);

  const setup = (
    <>
      <View style={s.row} accessibilityRole="radiogroup" accessibilityLabel="Difficulty">
        {DIFFICULTIES.filter((d) => ['professional', 'nightmare', 'insanity', 'zero'].includes(d.id)).map((d) => (
          <Chip key={d.id} label={d.name} on={d.id === difficultyId || (d.id === 'professional' && ['amateur', 'intermediate'].includes(difficultyId))} onPress={() => setDifficulty(d.id)} />
        ))}
      </View>
      <Small style={{ marginTop: -8 }}>
        {shown === 0 ? 'No evidence shows, except the Mimic’s fake orbs. Use the questions to narrow it down.' : shown < 3 ? `${3 - shown} evidence will stay hidden on this difficulty. The questions help you cross ghosts off.` : 'All 3 evidence can be found (also Amateur & Intermediate).'}
      </Small>

      <View>
        {EVIDENCE.map((e) => {
          const m = marks[e.id] ?? 'none';
          return (
            <Pressable
              key={e.id}
              onPress={() => {
                tick();
                toggle(e.id);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: m === 'found' ? true : m === 'ruled' ? 'mixed' : false }}
              aria-checked={m === 'found' ? true : m === 'ruled' ? 'mixed' : false}
              accessibilityLabel={`${e.name}, ${m === 'found' ? 'found' : m === 'ruled' ? 'ruled out' : 'not checked'}`}
              accessibilityHint="Tap to cycle: found, ruled out, not checked"
              style={s.evRow}
            >
              <View style={s.box}>
                <Text style={[s.boxMark, m === 'ruled' && { color: colors.inkFaded }]}>{m === 'found' ? '✕' : m === 'ruled' ? '–' : ''}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.evName, m === 'ruled' && s.struck]}>{e.name}</Text>
                <Small>{e.how}</Small>
              </View>
            </Pressable>
          );
        })}
        <Small style={{ marginTop: 4 }}>Tap once = found · twice = ruled out · three times = clear</Small>
      </View>

      {next ? (
        <Card>
          <Text style={s.cardTitle}>Check {next.evidence.name} next</Text>
          <Small>
            {next.withIt} of the {left.length} ghosts left have it, {next.without} don’t. Use the {next.evidence.tool}.
          </Small>
        </Card>
      ) : null}

      {evidenceDone ? (
        <Card tone="warn">
          <Text style={[s.cardTitle, { color: colors.redInk }]}>That’s all the evidence you’ll get</Text>
          <Small style={{ color: colors.redInk }}>
            On {DIFFICULTIES.find((d) => d.id === difficultyId)?.name ?? 'this difficulty'} the {shown === 1 ? 'other two evidence are' : 'last evidence is'} hidden, so don’t wait for {shown === 1 ? 'them' : 'it'}. Answer the questions to narrow it down.
          </Small>
        </Card>
      ) : null}

      {mimicWarn ? (
        <Card tone="warn">
          <Text style={[s.cardTitle, { color: colors.redInk }]}>Orbs could be The Mimic’s fakes</Text>
          <Small style={{ color: colors.redInk }}>The Mimic always shows orbs. Look for its real evidence: Spirit Box, Freezing, UV.</Small>
        </Card>
      ) : null}

      {tools ? (
        <>
          <H2>Hunts & smudge timer</H2>
          {tools}
        </>
      ) : null}

      <H2>How often is it hunting?</H2>
      <View style={s.row}>
        {PACES.map((p) => (
          <Chip key={p.id} label={p.label} on={pace === p.id} onPress={() => setPace(pace === p.id ? null : p.id)} />
        ))}
        <Chip label="Not sure" on={pace === null} onPress={() => setPace(null)} />
      </View>
      {pace && pace !== 'normal' ? (
        <Small>
          {paceMatches.length
            ? `Fits ${pace === 'early' ? 'early hunters' : 'late hunters'}: ${paceMatches.map((g) => g.name).join(', ')}. A lean, not proof.`
            : 'None of the ghosts left are known for that. Run their hard tests.'}
        </Small>
      ) : null}

    </>
  );

  const questionList = (
    <>
      {showQuestions ? (
        <>
          <H2>Ask these questions</H2>
          <Small style={{ marginTop: -8 }}>Answer what you saw. Each answer crosses ghosts off the list. Leave it on “Not sure” if you haven’t tested it.</Small>
          <View style={s.leftBar}>
            <Text style={s.leftLabel}>{left.length === 1 ? 'It’s a' : `${left.length} left:`}</Text>
            <Text style={s.leftNames}>{left.length ? left.map((g) => g.name).join(' · ') : 'Nothing fits your answers'}</Text>
          </View>
          {questions.map((q) => {
            const crossed = crossedOutBy(q, answers, byEvidence);
            const answered = answers[q.id] !== undefined;
            return (
              <View key={q.id} style={s.question}>
                <Text style={s.qText}>{q.ask}</Text>
                {q.how ? <Small>{q.how}</Small> : null}
                <View style={s.row}>
                  {q.options.map((o, i) => (
                    <Chip key={o.label} label={o.label} on={answers[q.id] === i} onPress={() => onAnswer(q.id, answers[q.id] === i ? null : i)} />
                  ))}
                </View>
                {answered ? (
                  crossed.length ? (
                    <Text style={s.crossed}>Crossed out: {crossed.map((g) => g.name).join(', ')}</Text>
                  ) : (
                    <Small>This answer doesn’t rule anyone out. Try another test.</Small>
                  )
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}

    </>
  );

  const crossedCount = GHOSTS.length - left.length;

  const ghostList = (
    <>
      <H2>We believe the ghost is a…</H2>
      <Small style={{ marginTop: -8 }}>
        {left.length === 0
          ? byEvidence.length
            ? 'No ghost fits your answers. Set one you’re unsure of back to “Not sure”.'
            : 'No ghost has this mix of evidence. See below for what to double-check.'
          : `${left.length} ${left.length === 1 ? 'ghost' : 'ghosts'} left · tap a name to open its page`}
      </Small>

      {noMatch ? (
        <Card tone="warn">
          <Text style={[s.cardTitle, { color: colors.redInk }]}>Something was marked wrong</Text>
          {fitsOnPro.length ? (
            <Small style={{ color: colors.redInk }}>
              Check the difficulty: on {DIFFICULTIES.find((d) => d.id === difficultyId)?.name ?? 'this difficulty'} only {shown} evidence show, but on Professional this would be {fitsOnPro.map((g) => g.name).join(' or ')}.
            </Small>
          ) : null}
          {misses.map((m) => (
            <Small key={m.evidence.id} style={{ color: colors.redInk }}>
              If “{m.evidence.name}” isn’t really {m.mark === 'found' ? 'found' : 'ruled out'}: {m.ghosts.map((g) => g.name).join(', ')}
            </Small>
          ))}
          <Small style={{ color: colors.redInk }}>Tap the evidence you’re least sure of to clear it.</Small>
        </Card>
      ) : null}

      <View style={s.grid}>
        {GHOSTS.map((g) => {
          const ok = leftIds.has(g.id);
          const why = ok ? null : whyRuledOut(g, marks, shown, answers);
          return (
            <Pressable
              key={g.id}
              onPress={() => router.push({ pathname: '/ghost/[id]', params: { id: g.id } })}
              accessibilityRole="link"
              accessibilityLabel={`${g.name}, ${ok ? 'still possible' : `ruled out${why ? `: ${why}` : ''}`}`}
              style={s.ghostCell}
            >
              <Text style={[s.ghostName, ok ? s.ghostOn : s.ghostOff]}>{g.name}</Text>
              {showWhy && why ? <Text style={s.why} numberOfLines={2}>{why}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      {crossedCount > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => setShowWhy(!showWhy)} style={s.whyToggle}>
          <Text style={s.whyToggleText}>{showWhy ? 'Hide why they’re crossed out' : 'Why are they crossed out?'}</Text>
        </Pressable>
      ) : null}

      {left.length === 1 ? (
        <Card tone="good" style={s.solved}>
          {GHOST_THUMB[left[0].id] ? (
            <Image source={GHOST_THUMB[left[0].id]} style={s.solvedArt} contentFit="contain" accessibilityLabel={`Sketch of the ${left[0].name}`} />
          ) : null}
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.cardTitle}>It’s a {left[0].name}</Text>
            <Body>Mark it in your in-game journal, grab your gear and head to the truck.</Body>
          </View>
        </Card>
      ) : null}
    </>
  );

  return (
    <Columns min={330}>
      <View style={{ gap: 14 }}>{setup}</View>
      {showQuestions ? <View style={{ gap: 14 }}>{questionList}</View> : null}
      <View style={{ gap: 14 }}>{ghostList}</View>
    </Columns>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  evRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  box: { width: 26, height: 26, borderWidth: 2, borderColor: colors.ink, borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  boxMark: { fontFamily: fonts.handBold, fontSize: 20, lineHeight: 24, color: colors.ink },
  evName: { fontFamily: fonts.hand, fontSize: 20, lineHeight: 26, color: colors.ink },
  struck: { textDecorationLine: 'line-through', textDecorationColor: colors.pencilRed, color: colors.inkFaded },
  cardTitle: { fontFamily: fonts.handBold, fontSize: 19, color: colors.ink },
  question: { gap: 4, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.paperDim },
  qText: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.ink },
  crossed: { fontFamily: fonts.hand, fontSize: 16, color: colors.pencilRed, textDecorationLine: 'line-through', textDecorationColor: colors.pencilRed },
  leftBar: { backgroundColor: colors.paperCard, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 10, padding: 10, gap: 2 },
  leftLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.inkSoft },
  leftNames: { fontFamily: fonts.handBold, fontSize: 20, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  ghostCell: { width: '33.33%', minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, paddingVertical: 2 },
  ghostName: { fontSize: 17, textAlign: 'center' },
  ghostOn: { fontFamily: fonts.handBold, color: colors.ink },
  ghostOff: { fontFamily: fonts.hand, color: colors.inkFaded, textDecorationLine: 'line-through', textDecorationColor: colors.pencilRed },
  why: { fontFamily: fonts.body, fontSize: 11, lineHeight: 14, color: colors.pencilRed, textAlign: 'center' },
  whyToggle: { minHeight: 44, justifyContent: 'center', alignSelf: 'center', paddingHorizontal: 8 },
  whyToggleText: { fontFamily: fonts.hand, fontSize: 16, color: colors.redInk, textDecorationLine: 'underline' },
  solved: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  solvedArt: { width: 96, height: 72 },
});
