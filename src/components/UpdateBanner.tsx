import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../lib/theme';

/** “A journal update is ready” once an over-the-air update has downloaded. */
export function UpdateBanner() {
  if (Platform.OS === 'web' || !Updates.isEnabled) return null;
  return <NativeUpdateBanner />;
}

function NativeUpdateBanner() {
  const { isUpdatePending } = Updates.useUpdates();
  const [later, setLater] = useState(false);
  const insets = useSafeAreaInsets();
  if (!isUpdatePending || later) return null;
  return (
    <View style={[s.bar, { bottom: Math.max(insets.bottom, 8) + 72 }]} accessibilityLiveRegion="polite">
      <Text style={s.text}>A journal update is ready.</Text>
      <Pressable accessibilityRole="button" onPress={() => setLater(true)} style={s.btn}>
        <Text style={[s.btnText, { color: colors.paperDim }]}>Later</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => Updates.reloadAsync().catch(() => {})} style={[s.btn, s.btnOn]}>
        <Text style={[s.btnText, { color: colors.ink }]}>Restart</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    position: 'absolute', left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.ink, borderRadius: 14, paddingLeft: 16, paddingRight: 8, paddingVertical: 6,
    maxWidth: 520, alignSelf: 'center',
  },
  text: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.paper },
  btn: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 10 },
  btnOn: { backgroundColor: colors.paper },
  btnText: { fontFamily: fonts.handBold, fontSize: 17 },
});
