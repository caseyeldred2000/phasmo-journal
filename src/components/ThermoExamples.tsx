import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../lib/theme';

// Example thermometer readings, drawn like a digital readout.
const READINGS = [
  { value: '-1.4°C', counts: true, note: 'Freezing' },
  { value: '0.7°C', counts: true, note: 'Under 1°C counts' },
  { value: '1.0°C', counts: false, note: 'Not quite' },
  { value: '3.8°C', counts: false, note: 'Cold, not evidence' },
];

export function ThermoExamples() {
  return (
    <View style={{ gap: 8 }}>
      <View style={s.grid}>
        {READINGS.map((r) => (
          <View
            key={r.value}
            style={[s.tile, { borderColor: r.counts ? '#3F6B3A' : colors.redInk }]}
            accessibilityLabel={`${r.value}: ${r.counts ? 'counts as Freezing evidence' : 'does not count'}`}
          >
            <View style={s.screen}>
              <Text style={s.digits}>{r.value}</Text>
            </View>
            <Text style={[s.verdict, { color: r.counts ? '#2E5426' : colors.redInk }]}>
              {r.counts ? '✓ ' : '✗ '}
              {r.note}
            </Text>
          </View>
        ))}
      </View>
      <View style={s.tip}>
        <Text style={s.tipTitle}>Always use Celsius</Text>
        <Text style={s.tipBody}>
          Switch the game’s temperature to °C in Settings. The line is 1°C, which is 33.8°F, so in Fahrenheit a reading like 33°F is easy to misjudge. In Celsius, anything starting with 0 or a minus sign counts.
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { flexGrow: 1, flexBasis: '45%', borderWidth: 1.5, borderRadius: 10, padding: 8, gap: 6, backgroundColor: colors.paperCard },
  screen: { backgroundColor: '#1F2A1E', borderRadius: 6, paddingVertical: 8, alignItems: 'center' },
  digits: { fontFamily: fonts.bodyBold, fontSize: 22, color: '#B8F28A', letterSpacing: 1 },
  verdict: { fontFamily: fonts.bodyBold, fontSize: 13, textAlign: 'center' },
  tip: { backgroundColor: colors.warnBg, borderRadius: 10, padding: 10, gap: 2, borderWidth: 1.5, borderColor: colors.redInk, borderStyle: 'dashed' },
  tipTitle: { fontFamily: fonts.handBold, fontSize: 18, color: colors.redInk },
  tipBody: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.redInk },
});
