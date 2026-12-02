import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Body, Card, Chip, H2, JournalPage, Small } from '../components/Journal';
import { EVIDENCE_BY_ID } from '../data/evidence';
import { CONTROLS, CONTROLS_NOTE, CURSED, CURSED_RULES, DIFFICULTIES, LIGHT_LIMITS, MAPS, PLATFORMS, TOOLS, type ControlId, type Platform, type Tool } from '../data/gear';
import { useInvestigation } from '../lib/store';
import { ThermoExamples } from '../components/ThermoExamples';
import { colors, fonts } from '../lib/theme';

type Section = 'tools' | 'controls' | 'cursed' | 'maps';

export default function GearScreen() {
  const [section, setSection] = useState<Section>('tools');

  return (
    <JournalPage title="Gear">
      <View style={s.row}>
        <Chip label="Equipment" on={section === 'tools'} onPress={() => setSection('tools')} />
        <Chip label="Controls" on={section === 'controls'} onPress={() => setSection('controls')} />
        <Chip label="Cursed objects" on={section === 'cursed'} onPress={() => setSection('cursed')} />
        <Chip label="Maps" on={section === 'maps'} onPress={() => setSection('maps')} />
      </View>
      {section === 'tools' || section === 'controls' ? <PlatformPicker /> : null}
      {section === 'tools' ? <Tools /> : section === 'controls' ? <Controls /> : section === 'cursed' ? <Cursed /> : <Maps />}
    </JournalPage>
  );
}

// Each platform's familiar color: Steam navy for PC, Xbox green, PlayStation blue.
const PLATFORM_COLORS: Record<Platform, { fill: string; text: string }> = {
  pc: { fill: '#1B2838', text: '#1B2838' },
  xbox: { fill: '#107C10', text: '#0B5E0B' },
  ps: { fill: '#0070D1', text: '#00539F' },
};

function PlatformPicker() {
  const { platform, setPlatform } = useInvestigation();
  return (
    <View style={{ gap: 4 }}>
      <Small>Show buttons for</Small>
      <View style={s.row}>
        {PLATFORMS.map((p) => {
          const on = platform === p.id;
          const c = PLATFORM_COLORS[p.id];
          return (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => setPlatform(p.id)}
              style={[s.platform, { borderColor: c.fill, backgroundColor: on ? c.fill : 'transparent' }]}
            >
              <Text style={[s.platformText, { color: on ? '#FFFFFF' : c.text }]}>{p.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function keyFor(id: string, platform: Platform) {
  const c = CONTROLS.find((x) => x.id === (id as ControlId));
  return c ? c[platform] + (c.unsure && platform !== 'pc' ? '*' : '') : id;
}

/** Renders a step, turning {place} etc. into a key badge for the chosen platform. */
function Step({ text, n }: { text: string; n: number }) {
  const { platform } = useInvestigation();
  const parts = text.split(/\{(\w+)\}/);
  return (
    <View style={s.stepRow}>
      <Text style={s.stepNum}>{n}</Text>
      <Text style={s.stepText}>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <Text key={i} style={s.key}>{` ${keyFor(part, platform)} `}</Text>
          ) : (
            <Text key={i}>{part}</Text>
          ),
        )}
      </Text>
    </View>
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
      {t.goes ? (
        <Small style={{ color: colors.ink }}>
          <Text style={{ fontFamily: fonts.bodyBold }}>Where it goes: </Text>{t.goes}
        </Small>
      ) : null}
      <View style={s.badges}>
        {t.staysOn ? <Text style={[s.badge, s.badgeGood]}>Keeps working when set down</Text> : null}
        {t.electronic ? <Text style={[s.badge, s.badgeWarn]}>Electronic: off when hiding</Text> : null}
      </View>
      <View style={{ gap: 6, marginTop: 2 }}>
        {t.steps.map((step, i) => <Step key={i} n={i + 1} text={step} />)}
      </View>
      {t.tiers?.map((tier) => (
        <Small key={tier.tier} style={{ color: colors.ink }}>
          <Text style={{ fontFamily: fonts.bodyBold }}>{tier.tier}: </Text>{tier.detail}
        </Small>
      ))}
      {t.id === 'thermometer' ? <ThermoExamples /> : null}
    </Card>
  );
}

function Controls() {
  const { platform } = useInvestigation();
  const leaveOn = TOOLS.filter((t) => t.staysOn).map((t) => t.name);
  return (
    <>
      <View style={s.table}>
        {CONTROLS.map((c, i) => (
          <View key={c.id} style={[s.ctrlRow, i === 0 && { borderTopWidth: 0 }]}>
            <Text style={s.ctrlAction}>{c.action}</Text>
            <Text style={s.key}>{` ${c[platform]}${c.unsure && platform !== 'pc' ? '*' : ''} `}</Text>
          </View>
        ))}
      </View>
      <Small>{CONTROLS_NOTE}</Small>

      <H2>Place vs. drop</H2>
      <Body>
        <Text style={{ fontFamily: fonts.bodyBold }}>Place</Text> ({keyFor('place', platform)}) sets the item exactly where you’re looking: on a table, a shelf, a Tripod, or a wall for items that mount. <Text style={{ fontFamily: fonts.bodyBold }}>Drop</Text> ({keyFor('drop', platform)}) lets it fall at your feet. Use Place for anything you want aimed or on a wall.
      </Body>

      <H2>Turn it on, then set it down</H2>
      <Body>These keep working on their own once you switch them on and set them down:</Body>
      <Body style={{ fontFamily: fonts.hand, fontSize: 18 }}>{leaveOn.join(' · ')}</Body>
      <Small>Turn it on first with {keyFor('use', platform)}, then place it. Anything electronic that’s on near you during a hunt helps the ghost find you.</Small>
    </>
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
        {DIFFICULTIES.filter((d) => d.id !== 'zero').map((d) => (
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
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  platform: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 22, borderWidth: 2 },
  platformText: { fontFamily: fonts.bodyBold, fontSize: 15 },
  badge: { fontFamily: fonts.bodyBold, fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' },
  badgeGood: { backgroundColor: '#DCE8D2', color: '#2E5426' },
  badgeWarn: { backgroundColor: colors.warnBg, color: colors.redInk },
  stepRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  stepNum: { fontFamily: fonts.handBold, fontSize: 17, color: colors.pencilRed, width: 14, lineHeight: 22 },
  stepText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.ink },
  key: { fontFamily: fonts.bodyBold, fontSize: 13, backgroundColor: colors.ink, color: colors.paper, borderRadius: 5, overflow: 'hidden' },
  ctrlRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.paperDim },
  ctrlAction: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.ink },
});
