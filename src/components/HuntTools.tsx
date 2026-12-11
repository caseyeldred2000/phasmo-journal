import { StyleSheet, Text, View } from 'react-native';
import { thump } from '../lib/haptics';
import { clock, smudgeVerdict } from '../lib/timers';
import { colors, fonts } from '../lib/theme';
import { InkButton } from './Field';
import { Card, Small } from './Journal';

export type HuntToolsProps = {
  hunts: number;
  /** Seconds since the last logged hunt started, or null. */
  sinceHunt: number | null;
  /** Seconds on the smudge timer, or null when it isn't set. */
  smudgeSecs: number | null;
  smudgeRunning: boolean;
  onHunt: () => void;
  onUnhunt: () => void;
  onSmudgeStart: () => void;
  onSmudgeStop: () => void;
  onSmudgeClear: () => void;
  disabled?: boolean;
};

/** Hunt counter and smudge timer: the same two cards solo and in Squad rooms. */
export function HuntTools(p: HuntToolsProps) {
  const smudgeStopped = p.smudgeSecs !== null && !p.smudgeRunning;
  const read = p.smudgeSecs === null ? null : smudgeVerdict(p.smudgeSecs, smudgeStopped);
  const press = (fn: () => void) => () => {
    thump();
    fn();
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={s.tools}>
        <Card style={s.card}>
          <Small>Hunts this game</Small>
          <Text style={s.big} accessibilityLabel={`${p.hunts} hunts logged`}>{p.hunts}</Text>
          <View style={s.row}>
            <View style={{ flex: 1 }}><InkButton label="+1" onPress={press(p.onHunt)} disabled={p.disabled} /></View>
            <View style={{ flex: 1 }}><InkButton label="−1" outline onPress={press(p.onUnhunt)} disabled={p.disabled || p.hunts === 0} /></View>
          </View>
          {p.sinceHunt !== null ? <Small>Last one {clock(p.sinceHunt)} ago</Small> : null}
        </Card>
        <Card style={s.card}>
          <Small>Smudge timer</Small>
          <Text style={s.big} accessibilityLabel={p.smudgeSecs === null ? 'Smudge timer not started' : `Smudge timer ${clock(p.smudgeSecs)}`}>
            {p.smudgeSecs === null ? '–:––' : clock(p.smudgeSecs)}
          </Text>
          {p.smudgeRunning ? (
            <InkButton label="Stop" onPress={press(p.onSmudgeStop)} disabled={p.disabled} />
          ) : (
            <InkButton label={smudgeStopped ? 'Lit again' : 'Lit incense'} onPress={press(p.onSmudgeStart)} disabled={p.disabled} />
          )}
          {p.smudgeSecs !== null ? (
            <View style={s.row}>
              {p.smudgeRunning ? <View style={{ flex: 1 }}><InkButton label="Restart" outline onPress={press(p.onSmudgeStart)} disabled={p.disabled} /></View> : null}
              <View style={{ flex: 1 }}><InkButton label="Clear" outline onPress={press(p.onSmudgeClear)} disabled={p.disabled} /></View>
            </View>
          ) : null}
        </Card>
      </View>
      {read ? (
        <Card tone={smudgeStopped ? 'warn' : 'plain'}>
          <Small style={{ color: colors.ink }}>{read}</Small>
        </Card>
      ) : null}
      <Small>Tap Lit incense when you smudge the ghost, and +1 when it hunts (that stops the timer). After a hunt ends, no ghost can hunt again for 25s, a Demon for 20s.</Small>
    </View>
  );
}

const s = StyleSheet.create({
  tools: { flexDirection: 'row', gap: 8 },
  card: { flex: 1 },
  row: { flexDirection: 'row', gap: 6 },
  big: { fontFamily: fonts.bodyBold, fontSize: 30, color: colors.ink },
});
