import { router } from 'expo-router';
import type { EvidenceId } from '../data/evidence';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Chip, H2, Small } from './Journal';
import { EVIDENCE } from '../data/evidence';
import { DIFFICULTIES } from '../data/gear';
import { GHOSTS, type HuntPace } from '../data/ghosts';
import { ghostFits, remainingGhosts, suggestNextEvidence } from '../lib/filter';
import { type Marks } from '../lib/filter';
import { colors, fonts } from '../lib/theme';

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
};

/** The shared evidence page: used solo and inside Squad rooms. */
export function EvidenceBoard({ marks, shown, difficultyId, pace, onToggle, onDifficulty, onPace }: EvidenceBoardProps) {
  const toggle = onToggle;
  const setDifficulty = onDifficulty;
  const setPace = onPace;
  const left = remainingGhosts(marks, shown);
  const leftIds = new Set(left.map((g) => g.id));
  const next = suggestNextEvidence(marks, shown)[0];
  const mimicWarn = marks.orbs === 'found' && leftIds.has('mimic') && left.length > 1;
  const paceMatches = pace ? left.filter((g) => g.pace === pace) : [];

  return (
    <>
      <View style={s.row} accessibilityRole="radiogroup" accessibilityLabel="Difficulty">
        {DIFFICULTIES.filter((d) => ['professional', 'nightmare', 'insanity'].includes(d.id)).map((d) => (
          <Chip key={d.id} label={d.name} on={d.id === difficultyId || (d.id === 'professional' && ['amateur', 'intermediate'].includes(difficultyId))} onPress={() => setDifficulty(d.id)} />
        ))}
      </View>
      <Small style={{ marginTop: -8 }}>
        {shown < 3 ? `${3 - shown} evidence will stay hidden on this difficulty.` : 'All 3 evidence can be found (also Amateur & Intermediate).'}
      </Small>

      <View>
        {EVIDENCE.map((e) => {
          const m = marks[e.id] ?? 'none';
          return (
            <Pressable
              key={e.id}
              onPress={() => toggle(e.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: m === 'found' ? true : m === 'ruled' ? 'mixed' : false }}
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

      {mimicWarn ? (
        <Card tone="warn">
          <Text style={[s.cardTitle, { color: colors.redInk }]}>Orbs could be The Mimic’s fakes</Text>
          <Small style={{ color: colors.redInk }}>The Mimic always shows orbs. Look for its real evidence: Spirit Box, Freezing, UV.</Small>
        </Card>
      ) : null}

      <H2>How often is it hunting?</H2>
      <View style={s.row}>
        {PACES.map((p) => (
          <Chip key={p.id} label={p.label} on={pace === p.id} onPress={() => setPace(pace === p.id ? null : p.id)} />
        ))}
      </View>
      {pace && pace !== 'normal' ? (
        <Small>
          {paceMatches.length
            ? `Fits ${pace === 'early' ? 'early hunters' : 'late hunters'}: ${paceMatches.map((g) => g.name).join(', ')}. A lean, not proof.`
            : 'None of the ghosts left are known for that. Run their hard tests.'}
        </Small>
      ) : null}

      <H2>We believe the ghost is a…</H2>
      <Small style={{ marginTop: -8 }}>
        {left.length === 0
          ? `No ghost fits. Something was marked wrong: on this difficulty you can only find ${shown} evidence.`
          : `${left.length} ${left.length === 1 ? 'ghost' : 'ghosts'} left · tap a name to open its page`}
      </Small>
      <View style={s.grid}>
        {GHOSTS.map((g) => {
          const ok = ghostFits(g, marks, shown);
          return (
            <Pressable
              key={g.id}
              onPress={() => router.push({ pathname: '/ghost/[id]', params: { id: g.id } })}
              accessibilityRole="link"
              accessibilityLabel={`${g.name}, ${ok ? 'still possible' : 'ruled out'}`}
              style={s.ghostCell}
            >
              <Text style={[s.ghostName, ok ? s.ghostOn : s.ghostOff]}>{g.name}</Text>
            </Pressable>
          );
        })}
      </View>

      {left.length === 1 ? (
        <Card tone="good">
          <Text style={s.cardTitle}>It’s a {left[0].name}</Text>
          <Body>Mark it in your in-game journal, grab your gear and head to the truck.</Body>
        </Card>
      ) : null}
    </>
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
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  ghostCell: { width: '33.33%', minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  ghostName: { fontSize: 17, textAlign: 'center' },
  ghostOn: { fontFamily: fonts.handBold, color: colors.ink },
  ghostOff: { fontFamily: fonts.hand, color: colors.inkFaded, textDecorationLine: 'line-through', textDecorationColor: colors.pencilRed },
});
