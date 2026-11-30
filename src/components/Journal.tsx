import { router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, MAX_WIDTH } from '../lib/theme';

const TABS = [
  { label: 'Evidence', path: '/' },
  { label: 'Ghosts', path: '/ghosts' },
  { label: 'Gear', path: '/gear' },
  { label: 'Learn', path: '/learn' },
  { label: 'Squad', path: '/squad' },
] as const;

function activeTab(pathname: string) {
  if (pathname.startsWith('/ghost')) return '/ghosts';
  if (pathname.startsWith('/room')) return '/squad';
  return TABS.find((t) => t.path !== '/' && pathname.startsWith(t.path))?.path ?? '/';
}

/** The desk, the paper tabs along the top, and one scrollable journal page. */
export function JournalPage({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const current = activeTab(pathname);

  return (
    <View style={[styles.desk, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.column}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {TABS.map((t) => {
            const on = t.path === current;
            return (
              <Pressable
                key={t.path}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => router.replace(t.path)}
                style={[styles.tab, on ? styles.tabOn : styles.tabOff]}
              >
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <ScrollView style={styles.paper} contentContainerStyle={styles.paperInner}>
          <View style={styles.titleRow}>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
            {right}
          </View>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

export function H2({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text accessibilityRole="header" style={[styles.h2, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

export function Small({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={[styles.small, style]}>{children}</Text>;
}

export function Card({ children, style, tone = 'plain' }: { children: ReactNode; style?: ViewStyle; tone?: 'plain' | 'warn' | 'good' }) {
  return <View style={[styles.card, tone === 'warn' && styles.cardWarn, tone === 'good' && styles.cardGood, style]}>{children}</View>;
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textButton}>
      <Text style={styles.textButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  desk: { flex: 1, backgroundColor: colors.desk, paddingHorizontal: 8 },
  column: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  tabs: { flexDirection: 'row', gap: 3, paddingHorizontal: 4 },
  tab: { flexGrow: 1, alignItems: 'center', minHeight: 44, paddingHorizontal: 6, justifyContent: 'center', borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  tabOn: { backgroundColor: colors.paper },
  tabOff: { backgroundColor: colors.paperDim },
  tabText: { fontFamily: fonts.hand, fontSize: 16, color: '#3A2E20' },
  tabTextOn: { fontFamily: fonts.handBold, color: colors.ink },
  paper: { flex: 1, backgroundColor: colors.paper, borderRadius: 12, borderTopLeftRadius: 0 },
  paperInner: { padding: 18, paddingBottom: 40, gap: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderBottomWidth: 2, borderBottomColor: colors.ink, paddingBottom: 4 },
  title: { fontFamily: fonts.handBold, fontSize: 34, color: colors.ink, lineHeight: 40, flexShrink: 1 },
  h2: { fontFamily: fonts.handBold, fontSize: 23, color: colors.ink, marginTop: 6 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.inkSoft },
  card: { backgroundColor: colors.paperCard, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 10, padding: 12, gap: 6 },
  cardWarn: { backgroundColor: colors.warnBg, borderColor: colors.redInk, borderStyle: 'dashed' },
  cardGood: { borderColor: '#3F6B3A' },
  chip: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: 'transparent' },
  chipOn: { borderColor: colors.pencilRed },
  chipText: { fontFamily: fonts.hand, fontSize: 16, color: colors.inkSoft },
  chipTextOn: { fontFamily: fonts.handBold, color: colors.ink },
  textButton: { minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' },
  textButtonLabel: { fontFamily: fonts.hand, fontSize: 16, color: colors.redInk, textDecorationLine: 'underline' },
});
