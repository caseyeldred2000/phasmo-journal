import { router, type ErrorBoundaryProps } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SUPPORT_EMAIL } from '../lib/config';
import { EVIDENCE_PATH } from '../lib/layout';
import { colors, fonts } from '../lib/theme';

/**
 * Shown instead of a screen that crashed. Every route re-exports this as its
 * ErrorBoundary, so one broken page never takes the whole journal down.
 */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const report = () =>
    Linking.openURL(
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Phasmo Journal crashed')}&body=${encodeURIComponent(
        `What I was doing:\n\n\nError: ${error?.message ?? 'unknown'}`,
      )}`,
    ).catch(() => {});

  return (
    <View style={s.desk}>
      <ScrollView contentContainerStyle={s.center}>
        <View style={s.paper}>
          <Text style={s.title} accessibilityRole="header">A page got torn out</Text>
          <Text style={s.body}>Something went wrong on this page. Your journal is saved on this device.</Text>
          <Text style={s.detail} selectable>{error?.message ?? 'Unknown error'}</Text>
          <Pressable accessibilityRole="button" onPress={retry} style={s.btn}>
            <Text style={s.btnText}>Try again</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              try {
                router.replace(EVIDENCE_PATH);
              } catch {
                retry();
              }
            }}
            style={[s.btn, s.btnGhost]}
          >
            <Text style={[s.btnText, { color: colors.ink }]}>Back to Evidence</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={report} style={s.link}>
            <Text style={s.linkText}>Tell us what happened ({SUPPORT_EMAIL})</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  desk: { flex: 1, backgroundColor: colors.desk },
  center: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  paper: { backgroundColor: colors.paper, borderRadius: 12, padding: 20, gap: 12, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontFamily: fonts.handBold, fontSize: 30, lineHeight: 36, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  detail: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.inkSoft },
  btn: { minHeight: 48, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.ink },
  btnText: { fontFamily: fonts.handBold, fontSize: 18, color: colors.paper },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { fontFamily: fonts.hand, fontSize: 16, color: colors.redInk, textDecorationLine: 'underline' },
});
