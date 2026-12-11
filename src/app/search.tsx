import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Chip, JournalPage, Small } from '../components/Journal';
import { GHOST_THUMB } from '../data/art';
import { search, type Hit } from '../lib/search';
import { colors, fonts } from '../lib/theme';

const TRY = ['salt', 'smudge', 'crucifix', 'breaker', 'Banshee', 'orbs', 'hunt'];

export default function SearchScreen() {
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q), [q]);

  return (
    <JournalPage title="Search">
      <TextInput
        value={q}
        onChangeText={setQ}
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        placeholder="Ghosts, gear, cursed objects, maps…"
        placeholderTextColor={colors.inkSoft}
        accessibilityLabel="Search the journal"
        style={s.input}
      />

      {!q.trim() ? (
        <View style={{ gap: 6 }}>
          <Small>Try one of these:</Small>
          <View style={s.row}>
            {TRY.map((t) => <Chip key={t} label={t} on={false} onPress={() => setQ(t)} />)}
          </View>
        </View>
      ) : hits.length === 0 ? (
        <Small>Nothing in the journal matches “{q.trim()}”. Try a single word, like a ghost or a tool.</Small>
      ) : (
        <View>
          <Small>{hits.length === 40 ? 'Top 40 matches' : `${hits.length} ${hits.length === 1 ? 'match' : 'matches'}`}</Small>
          {hits.map((h) => <Result key={`${h.kind}-${h.id}`} hit={h} />)}
        </View>
      )}
    </JournalPage>
  );
}

function Result({ hit }: { hit: Hit }) {
  const thumb = hit.kind === 'Ghost' ? GHOST_THUMB[hit.id] : undefined;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${hit.title}, ${hit.kind}`}
      onPress={() => router.push(hit.href as never)}
      style={s.hit}
    >
      {thumb ? <Image source={thumb} style={s.thumb} contentFit="contain" accessibilityElementsHidden importantForAccessibility="no" /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <View style={s.hitTop}>
          <Text style={s.title}>{hit.title}</Text>
          <Text style={s.kind}>{hit.kind}</Text>
        </View>
        <Small style={{ color: colors.ink }}>{hit.blurb}</Small>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  input: { minHeight: 48, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 10, paddingHorizontal: 12, fontFamily: fonts.body, fontSize: 16, color: colors.ink, backgroundColor: colors.paperCard },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  hit: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.paperDim, minHeight: 56 },
  hitTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  title: { fontFamily: fonts.handBold, fontSize: 20, color: colors.ink, flexShrink: 1 },
  kind: { fontFamily: fonts.body, fontSize: 12, color: colors.pencilRed, textTransform: 'uppercase', letterSpacing: 0.5 },
  thumb: { width: 64, height: 48 },
});

export { ErrorBoundary } from '../components/ErrorPage';
