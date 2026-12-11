import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { GHOST_THUMB } from '../data/art';
import { tick } from '../lib/haptics';
import { EVIDENCE_PATH } from '../lib/layout';
import { backendConfigured } from '../lib/supabase';
import { colors, fonts } from '../lib/theme';

const KEY = 'phasmo-journal/tour/v1';

type Step = { title: string; body: string; art?: string };

const STEPS: Step[] = [
  {
    title: 'Your field journal',
    body: 'Keep it open next to the game. Mark what you find and the journal crosses ghosts off for you.',
    art: 'spirit',
  },
  {
    title: 'Tap to mark evidence',
    body: 'Tap once for found, twice for ruled out, three times to clear. “Check this next” tells you which tool splits the list best.',
    art: 'goryo',
  },
  {
    title: 'When evidence runs out',
    body: 'On Nightmare and Insanity some evidence stays hidden. Answer the behavior questions and use the smudge timer to finish the job.',
    art: 'yurei',
  },
  ...(backendConfigured
    ? [{ title: 'Hunt with your squad', body: 'In Squad, add friends by code and share one live journal in a room. Everyone’s marks show up instantly.', art: 'twins' }]
    : []),
];

/** A short first-launch walkthrough. Shown once per device. */
export function Tour() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  // Only over the evidence page (the website's front page has its own intro).
  const onEvidence = usePathname() === EVIDENCE_PATH;

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((seen) => {
        if (!seen) setOpen(true);
      })
      .catch(() => {});
  }, []);

  function close() {
    setOpen(false);
    AsyncStorage.setItem(KEY, String(Date.now())).catch(() => {});
  }

  if (!open || !onEvidence) return null;
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <View style={s.backdrop}>
        <View style={s.card} accessibilityViewIsModal>
          {step.art && GHOST_THUMB[step.art] ? (
            <Image source={GHOST_THUMB[step.art]} style={s.art} contentFit="contain" accessibilityElementsHidden importantForAccessibility="no" />
          ) : null}
          <Text style={s.count}>{i + 1} of {STEPS.length}</Text>
          <Text style={s.title} accessibilityRole="header">{step.title}</Text>
          <Text style={s.body}>{step.body}</Text>
          <View style={s.row}>
            <Pressable accessibilityRole="button" onPress={close} style={[s.btn, s.btnGhost]}>
              <Text style={[s.btnText, { color: colors.ink }]}>{last ? 'Close' : 'Skip'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                tick();
                if (last) close();
                else setI(i + 1);
              }}
              style={s.btn}
            >
              <Text style={s.btnText}>{last ? 'Start hunting' : 'Next'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 12, 9, 0.72)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, backgroundColor: colors.paper, borderRadius: 14, padding: 20, gap: 10, borderWidth: 2, borderColor: colors.ink },
  art: { width: 192, height: 144, alignSelf: 'center' },
  count: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft, textTransform: 'uppercase', letterSpacing: 0.6 },
  title: { fontFamily: fonts.handBold, fontSize: 28, lineHeight: 34, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  row: { flexDirection: 'row', gap: 10, marginTop: 6 },
  btn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.ink },
  btnText: { fontFamily: fonts.handBold, fontSize: 18, color: colors.paper },
});
