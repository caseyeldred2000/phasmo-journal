import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Body, Card, Chip, H2, JournalPage, Small } from '../components/Journal';
import { EVIDENCE_BY_ID } from '../data/evidence';
import { CURSED, CURSED_RULES, DIFFICULTIES, LIGHT_LIMITS, MAPS, TOOLS, type Tool } from '../data/gear';
import { colors, fonts } from '../lib/theme';

type Section = 'tools' | 'cursed' | 'maps';

export default function GearScreen() {
  const [section, setSection] = useState<Section>('tools');

  return (
    <JournalPage title="Gear">
      <View style={s.row}>
        <Chip label="Equipment" on={section === 'tools'} onPress={() => setSection('tools')} />
        <Chip label="Cursed objects" on={section === 'cursed'} onPress={() => setSection('cursed')} />
        <Chip label="Maps" on={section === 'maps'} onPress={() => setSection('maps')} />
      </View>
      {section === 'tools' ? <Tools /> : section === 'cursed' ? <Cursed /> : <Maps />}
    </JournalPage>
  );
}

function ToolCard({ t }: { t: Tool }) {
  return (
    <Card>
      <View style={s.cardTop}>
        <Text style={s.cardTitle}>{t.name}</Text>
        {t.evidence ? <Text style={s.tag}>{EVIDENCE_BY_ID[t.evidence].short}</Text> : null}
        {t.isNew ? <Text style={[s.tag, { color: colors.newBlue }]}>New</Text> : null}
      </View>
      <Body>{t.what}</Body>
      <Small>{t.howToUse}</Small>
      {t.tiers?.map((tier) => (
        <Small key={tier.tier} style={{ color: colors.ink }}>
          <Text style={{ fontFamily: fonts.bodyBold }}>{tier.tier}: </Text>{tier.detail}
        </Small>
      ))}
    </Card>
  );
}

function Tools() {
  return (
    <>
      <H2>Evidence tools</H2>
      <Small style={{ marginTop: -8 }}>One of each comes free with every contract.</Small>
      {TOOLS.filter((t) => t.kind === 'evidence').map((t) => <ToolCard key={t.id} t={t} />)}
      <H2>Optional gear</H2>
      {TOOLS.filter((t) => t.kind === 'optional').map((t) => <ToolCard key={t.id} t={t} />)}
    </>
  );
}

function Cursed() {
  return (
    <>
      <Card tone="warn">
        <Text style={[s.cardTitle, { color: colors.redInk }]}>Before you touch one</Text>
        {CURSED_RULES.map((r) => <Small key={r} style={{ color: colors.redInk }}>• {r}</Small>)}
      </Card>
      {CURSED.map((c) => (
        <Card key={c.id}>
          <View style={s.cardTop}>
            <Text style={s.cardTitle}>{c.name}</Text>
            <Text style={s.tag}>{c.cost}</Text>
          </View>
          <Body>{c.does}</Body>
          <Small style={{ color: colors.redInk }}>{c.danger}</Small>
        </Card>
      ))}
    </>
  );
}

function Maps() {
  return (
    <>
      <H2>Hunt length</H2>
      <View style={s.table}>
        <View style={[s.tr, s.th]}>
          {['Difficulty', 'Evid.', 'Small', 'Med', 'Large'].map((h) => <Text key={h} style={[s.td, s.thText]}>{h}</Text>)}
        </View>
        {DIFFICULTIES.map((d) => (
          <View key={d.id} style={s.tr}>
            <Text style={[s.td, { flex: 1.8 }]}>{d.name}</Text>
            <Text style={s.td}>{d.evidenceShown}</Text>
            <Text style={s.td}>{d.huntSmall}</Text>
            <Text style={s.td}>{d.huntMedium}</Text>
            <Text style={s.td}>{d.huntLarge}</Text>
          </View>
        ))}
      </View>
      <Small>Plus a grace period before the ghost can see you: 5s Amateur, 3s Professional, 2s Nightmare and Insanity, 1s in a cursed hunt.</Small>

      {(['Small', 'Medium', 'Large'] as const).map((size) => (
        <View key={size} style={{ gap: 4 }}>
          <H2>{size} maps</H2>
          <Small style={{ marginTop: -6 }}>{LIGHT_LIMITS[size]} lights on at once before the breaker trips</Small>
          {MAPS.filter((m) => m.size === size).map((m) => (
            <View key={m.name} style={s.mapRow}>
              <Text style={s.mapName}>{m.name}</Text>
              <Small>{m.floors} {m.floors === 1 ? 'floor' : 'floors'} · {m.rooms} rooms · {m.unlock}</Small>
            </View>
          ))}
        </View>
      ))}
    </>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  cardTitle: { fontFamily: fonts.handBold, fontSize: 20, color: colors.ink },
  tag: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#3F6B3A' },
  table: { borderWidth: 1.5, borderColor: colors.ink, borderRadius: 8, overflow: 'hidden' },
  tr: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: colors.paperDim },
  th: { backgroundColor: colors.paperDim, borderTopWidth: 0 },
  td: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.ink },
  thText: { fontFamily: fonts.bodyBold },
  mapRow: { minHeight: 44, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.paperDim, justifyContent: 'center' },
  mapName: { fontFamily: fonts.hand, fontSize: 19, color: colors.ink },
});
