import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Columns, H2, JournalPage, Small, TextButton } from '../../components/Journal';
import { ART_RATIO, GHOST_ART } from '../../data/art';
import { EVIDENCE_BY_ID } from '../../data/evidence';
import { GHOST_BY_ID, GHOSTS } from '../../data/ghosts';
import { colors, fonts } from '../../lib/theme';

export default function GhostPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ghost = id ? GHOST_BY_ID[id] : undefined;

  if (!ghost) {
    return (
      <JournalPage title="Not found">
        <Body>That page is missing from the journal.</Body>
        <TextButton label="Back to all ghosts" onPress={() => router.replace('/ghosts')} />
      </JournalPage>
    );
  }

  const index = GHOSTS.indexOf(ghost);

  return (
    <JournalPage title={ghost.name} right={<Small>page {index + 1} of 30</Small>}>
      <TextButton label="← Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/ghosts'))} />

      <Columns min={380}>
      <View style={{ gap: 14 }}>
      {GHOST_ART[ghost.id] ? (
        <Image
          source={GHOST_ART[ghost.id]}
          style={s.hero}
          contentFit="contain"
          transition={150}
          accessibilityLabel={`Field sketch of the ${ghost.name}`}
        />
      ) : null}
      <H2>In plain words</H2>
      <Body>{ghost.summary}</Body>

      <H2>Evidence</H2>
      <View style={s.evRow}>
        {ghost.evidence.map((e) => (
          <Text key={e} style={s.ev}>
            ☒ {EVIDENCE_BY_ID[e].name}{ghost.guaranteed === e ? ' (permanent evidence)' : ''}
          </Text>
        ))}
        {ghost.fakeOrbs ? <Text style={s.ev}>+ fake Ghost Orbs (permanent)</Text> : null}
      </View>
      {ghost.guaranteed || ghost.fakeOrbs ? (
        <Small>Permanent evidence always shows, even on Nightmare. It can never be the hidden one.</Small>
      ) : null}

      <View style={s.stats}>
        <View style={s.stat}><Small>Hunts from</Small><Text style={s.statVal}>{ghost.huntSanity}</Text></View>
        <View style={s.stat}><Small>Speed</Small><Text style={s.statVal}>{ghost.speed}</Text></View>
      </View>
      </View>

      <View style={{ gap: 14 }}>

      {ghost.hardTests.length ? (
        <>
          <H2>How to prove it</H2>
          {ghost.hardTests.map((t, i) => (
            <Card key={i} tone="good">
              <Text style={s.testDo}>{i + 1}. {t.do}</Text>
              <Body>{t.means}</Body>
            </Card>
          ))}
        </>
      ) : null}

      {ghost.softTells.length ? (
        <>
          <H2>Hints (don’t trust alone)</H2>
          {ghost.softTells.map((t, i) => (
            <Body key={i}>• {t}</Body>
          ))}
        </>
      ) : null}

      <H2>Surviving it</H2>
      <Body>{ghost.survive}</Body>

      {ghost.confusedWith.length ? (
        <>
          <H2>Often confused with</H2>
          <View style={s.evRow}>
            {ghost.confusedWith.map((cid) => (
              <Pressable
                key={cid}
                accessibilityRole="link"
                onPress={() => router.push({ pathname: '/ghost/[id]', params: { id: cid } })}
                style={s.pill}
              >
                <Text style={s.pillText}>{GHOST_BY_ID[cid].name}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
      </View>
      </Columns>
    </JournalPage>
  );
}

const s = StyleSheet.create({
  hero: { width: '100%', maxWidth: 520, aspectRatio: ART_RATIO, alignSelf: 'center', marginTop: -6, marginBottom: -10 },
  evRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  ev: { fontFamily: fonts.hand, fontSize: 18, color: colors.ink },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 8, padding: 10 },
  statVal: { fontFamily: fonts.handBold, fontSize: 19, color: colors.ink },
  testDo: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  pill: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 22, borderWidth: 1.5, borderColor: colors.ink },
  pillText: { fontFamily: fonts.hand, fontSize: 17, color: colors.ink },
});

export { ErrorBoundary } from '../../components/ErrorPage';
