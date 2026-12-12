import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text } from 'react-native';
import { brand, fonts } from '../lib/theme';

const native = Platform.OS !== 'web';

/**
 * The AWKRD GAMING loading screen: the studio mark draws in, a neon line sweeps
 * under it, then it fades into the journal. About 1.8 seconds; tap to skip.
 */
export function BrandSplash({ onDone }: { onDone: () => void }) {
  const mark = useState(() => new Animated.Value(0))[0];
  const line = useState(() => new Animated.Value(0))[0];
  const sub = useState(() => new Animated.Value(0))[0];
  const out = useState(() => new Animated.Value(1))[0];
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    Animated.timing(out, { toValue: 0, duration: 260, useNativeDriver: native }).start(() => onDone());
  };

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    const anim = Animated.sequence([
      Animated.timing(mark, { toValue: 1, duration: 420, easing: ease, useNativeDriver: native }),
      Animated.parallel([
        Animated.timing(line, { toValue: 1, duration: 420, easing: ease, useNativeDriver: false }),
        Animated.timing(sub, { toValue: 1, duration: 420, delay: 120, easing: ease, useNativeDriver: native }),
      ]),
      Animated.delay(520),
    ]);
    anim.start(({ finished }) => finished && finish());
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.screen, { opacity: out }]}>
      <Pressable style={s.center} onPress={finish} accessibilityRole="image" accessibilityLabel="AWKRD GAMING presents Phasmo Journal. Tap to skip.">
        <Animated.View style={{ alignItems: 'center', opacity: mark, transform: [{ scale: mark.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
          <Text style={s.awkrd}>AWKRD</Text>
          <Text style={[s.awkrd, s.gaming]}>GAMING</Text>
        </Animated.View>
        <Animated.View style={[s.line, { width: line.interpolate({ inputRange: [0, 1], outputRange: [0, 140] }) }]} />
        <Animated.View style={{ alignItems: 'center', opacity: sub, transform: [{ translateY: sub.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          <Text style={s.presents}>PRESENTS</Text>
          <Text style={s.app}>PHASMO JOURNAL</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  screen: { backgroundColor: brand.black, zIndex: 100 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  awkrd: { fontFamily: fonts.display, fontSize: 76, lineHeight: 74, letterSpacing: 4, color: brand.text },
  gaming: { color: brand.purple },
  line: { height: 3, borderRadius: 2, backgroundColor: brand.neon, shadowColor: brand.neon, shadowOpacity: 0.8, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  presents: { fontFamily: fonts.body, fontSize: 11, letterSpacing: 4, color: brand.muted },
  app: { fontFamily: fonts.display, fontSize: 26, letterSpacing: 3, color: brand.text, marginTop: 2 },
});
