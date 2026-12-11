import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CardGrid, JournalPage, Small } from '../components/Journal';
import { GHOST_THUMB } from '../data/art';
import { EVIDENCE_BY_ID } from '../data/evidence';
import { GHOSTS } from '../data/ghosts';
import { ghostFits } from '../lib/filter';
import { useInvestigation } from '../lib/store';
import { colors, fonts } from '../lib/theme';

export default function GhostsScreen() {
  const { marks, shown } = useInvestigation();
  const [q, setQ] = useState('');
  const list = GHOSTS.filter((g) => g.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <JournalPage title="Ghosts">
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search 30 ghosts"
        placeholderTextColor={colors.inkSoft}
        accessibilityLabel="Search ghosts"
        style={s.search}
      />
      <CardGrid min={300}>
        {list.map((g) => {
          const ok = ghostFits(g, marks, shown);
          return (
            <Pressable
              key={g.id}
              accessibilityRole="link"
              onPress={() => router.push({ pathname: '/ghost/[id]', params: { id: g.id } })}
              style={s.row}
            >
              <Image source={GHOST_THUMB[g.id]} style={[s.thumb, !ok && { opacity: 0.45 }]} contentFit="contain" accessibilityElementsHidden importantForAccessibility="no" />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={s.rowTop}>
                  <Text style={[s.name, !ok && s.nameOff]}>{g.name}</Text>
                  <Small>{g.evidence.map((e) => EVIDENCE_BY_ID[e].short).join(' · ')}{g.fakeOrbs ? ' (+ fake orbs)' : ''}</Small>
                </View>
                <Small style={{ color: colors.ink }}>{g.summary}</Small>
              </View>
            </Pressable>
          );
        })}
      </CardGrid>
      {list.length === 0 ? <Small>No ghost by that name.</Small> : null}
    </JournalPage>
  );
}

const s = StyleSheet.create({
  search: { minHeight: 44, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 10, paddingHorizontal: 12, fontFamily: fonts.body, fontSize: 15, color: colors.ink, backgroundColor: colors.paperCard },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.paperDim, gap: 10 },
  thumb: { width: 80, height: 60 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 },
  name: { fontFamily: fonts.handBold, fontSize: 22, color: colors.ink },
  nameOff: { color: colors.inkFaded, textDecorationLine: 'line-through', textDecorationColor: colors.pencilRed },
});

export { ErrorBoundary } from '../components/ErrorPage';
