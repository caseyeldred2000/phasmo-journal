import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, CardGrid, Chip, H2, JournalPage, Small, TextButton } from '../components/Journal';
import { EVIDENCE } from '../data/evidence';
import { DATA_VERSION } from '../data/ghosts';
import { FIRST_CONTRACT, GLOSSARY } from '../data/learn';
import { News } from '../components/News';
import { ThermoExamples } from '../components/ThermoExamples';
import { colors, fonts } from '../lib/theme';

type Section = 'walkthrough' | 'evidence' | 'words';

const SECTIONS: Section[] = ['walkthrough', 'evidence', 'words'];

export default function LearnScreen() {
  const params = useLocalSearchParams<{ section?: string }>();
  const [section, setSection] = useState<Section>(SECTIONS.includes(params.section as Section) ? (params.section as Section) : 'walkthrough');

  return (
    <JournalPage title="Learn">
      <News limit={1} />
      <View style={s.row}>
        <Chip label="First contract" on={section === 'walkthrough'} onPress={() => setSection('walkthrough')} />
        <Chip label="Evidence 101" on={section === 'evidence'} onPress={() => setSection('evidence')} />
        <Chip label="Words" on={section === 'words'} onPress={() => setSection('words')} />
      </View>
      {section === 'walkthrough' ? <Walkthrough /> : section === 'evidence' ? <Evidence101 /> : <Words />}
      <Small style={{ marginTop: 16 }}>
        Phasmo Journal is an unofficial fan companion and is not affiliated with Kinetic Games. Game data for {DATA_VERSION}.
      </Small>
      <View style={s.row}>
        <TextButton label="About this app" onPress={() => router.push('/about')} />
        <TextButton label="Privacy policy" onPress={() => router.push('/privacy')} />
        <TextButton label="Support" onPress={() => router.push('/support')} />
      </View>
    </JournalPage>
  );
}

function Walkthrough() {
  const [i, setI] = useState(0);
  const step = FIRST_CONTRACT[i];
  const last = i === FIRST_CONTRACT.length - 1;

  return (
    <View style={{ gap: 12 }}>
      <Small>Step {i + 1} of {FIRST_CONTRACT.length}</Small>
      <View style={s.progress}>
        <View style={[s.progressFill, { width: `${((i + 1) / FIRST_CONTRACT.length) * 100}%` }]} />
      </View>
      <H2 style={{ fontSize: 28, marginTop: 0 }}>{step.title}</H2>
      <Body>{step.intro}</Body>
      <View style={{ gap: 8 }}>
        {step.doThis.map((d, n) => (
          <View key={n} style={s.doRow}>
            <Text style={s.doNum}>{n + 1}</Text>
            <Body style={{ flex: 1 }}>{d}</Body>
          </View>
        ))}
      </View>
      {step.tip ? (
        <Card tone="warn">
          <Text style={s.tipLabel}>Tip</Text>
          <Small style={{ color: colors.redInk }}>{step.tip}</Small>
        </Card>
      ) : null}
      <View style={s.navRow}>
        <Pressable accessibilityRole="button" disabled={i === 0} onPress={() => setI(i - 1)} style={[s.navBtn, s.navBtnGhost, i === 0 && { opacity: 0.4 }]}>
          <Text style={[s.navText, { color: colors.ink }]}>Back</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setI(last ? 0 : i + 1)} style={s.navBtn}>
          <Text style={s.navText}>{last ? 'Start over' : 'Next'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Evidence101() {
  return (
    <>
      <Body>Every ghost leaves exactly 3 of these 7 kinds of evidence. Find them, and the journal crosses ghosts off for you.</Body>
      <CardGrid min={360}>
      {EVIDENCE.map((e) => (
        <Card key={e.id}>
          <Text style={s.cardTitle}>{e.name}</Text>
          <Small style={{ color: colors.ink }}>Tool: {e.tool}</Small>
          <Body>{e.how}</Body>
          {e.tips.map((t) => <Small key={t}>• {t}</Small>)}
          {e.id === 'freezing' ? <ThermoExamples /> : null}
        </Card>
      ))}
      </CardGrid>
    </>
  );
}

function Words() {
  return (
    <View style={{ gap: 10 }}>
      {GLOSSARY.map((g) => (
        <View key={g.term} style={{ gap: 2 }}>
          <Text style={s.cardTitle}>{g.term}</Text>
          <Body>{g.meaning}</Body>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  progress: { height: 6, borderRadius: 3, backgroundColor: colors.paperDim, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: colors.pencilRed },
  doRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  doNum: { fontFamily: fonts.handBold, fontSize: 20, color: colors.pencilRed, width: 20 },
  tipLabel: { fontFamily: fonts.handBold, fontSize: 17, color: colors.redInk },
  cardTitle: { fontFamily: fonts.handBold, fontSize: 20, color: colors.ink },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  navBtn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  navBtnGhost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.ink },
  navText: { fontFamily: fonts.handBold, fontSize: 18, color: colors.paper },
});

export { ErrorBoundary } from '../components/ErrorPage';
