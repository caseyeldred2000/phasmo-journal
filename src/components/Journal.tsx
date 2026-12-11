import { router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tick } from '../lib/haptics';
import { EVIDENCE_PATH, useWide } from '../lib/layout';
import { backendConfigured } from '../lib/supabase';
import { colors, fonts, MAX_WIDTH } from '../lib/theme';

const TABS = [
  { label: 'Evidence', path: EVIDENCE_PATH },
  { label: 'Ghosts', path: '/ghosts' },
  { label: 'Gear', path: '/gear' },
  { label: 'Learn', path: '/learn' },
  { label: 'Squad', path: '/squad' },
] as const;

const VISIBLE_TABS = TABS.filter((t) => t.path !== '/squad' || backendConfigured);

function activeTab(pathname: string) {
  if (pathname.startsWith('/search')) return '/search';
  if (pathname.startsWith('/ghost')) return '/ghosts';
  if (pathname.startsWith('/room')) return '/squad';
  if (pathname.startsWith('/privacy') || pathname.startsWith('/support') || pathname.startsWith('/about')) return '/learn';
  return TABS.find((t) => t.path !== '/' && pathname.startsWith(t.path))?.path ?? EVIDENCE_PATH;
}

/** A magnifying glass drawn with two views, so it needs no icon font. */
function SearchGlyph({ color }: { color: string }) {
  return (
    <View style={{ width: 20, height: 20 }}>
      <View style={{ position: 'absolute', left: 1, top: 1, width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: color }} />
      <View style={{ position: 'absolute', left: 12, top: 14, width: 8, height: 2.5, borderRadius: 1, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
    </View>
  );
}

/** The desk, the paper tabs along the top, and one scrollable journal page. */
export function JournalPage({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const current = activeTab(pathname);
  const wide = useWide();

  const tabs = (
    <View style={wide ? styles.sideTabs : styles.tabs} accessibilityRole="tablist">
      {wide ? <Text style={styles.brand}>Phasmo{'\n'}Journal</Text> : null}
      {VISIBLE_TABS.map((t) => {
        const on = t.path === current;
        return (
          <Pressable
            key={t.path}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            aria-selected={on}
            onPress={() => router.replace(t.path)}
            style={[wide ? styles.sideTab : styles.tab, on ? styles.tabOn : styles.tabOff]}
          >
            <Text style={[styles.tabText, wide && styles.sideTabText, on && styles.tabTextOn]}>{t.label}</Text>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel="Search the journal"
        accessibilityState={{ selected: current === '/search' }}
        aria-selected={current === '/search'}
        onPress={() => (current === '/search' ? null : router.push('/search'))}
        style={[
          wide ? styles.sideTab : styles.searchTab,
          current === '/search' ? styles.tabOn : styles.tabOff,
          wide && { flexDirection: 'row', alignItems: 'center', gap: 10 },
        ]}
      >
        <SearchGlyph color={current === '/search' ? colors.ink : '#3A2E20'} />
        {wide ? <Text style={[styles.tabText, styles.sideTabText, current === '/search' && styles.tabTextOn]}>Search</Text> : null}
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.desk, wide && styles.deskWide, { paddingTop: insets.top + (wide ? 20 : 8), paddingBottom: Math.max(insets.bottom, wide ? 20 : 8) }]}>
      <View style={[styles.column, wide && styles.columnWide]}>
        {tabs}
        <ScrollView
          style={[styles.paper, wide && styles.paperWide]}
          contentContainerStyle={[styles.paperInner, wide && styles.paperInnerWide]}
        >
          <View style={styles.titleRow}>
            <Text style={[styles.title, wide && styles.titleWide]} accessibilityRole="header">{title}</Text>
            {right}
          </View>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

/**
 * Side-by-side on desktop, stacked on a phone. Each child becomes a column;
 * `min` is the narrowest a column may get before they wrap.
 */
export function Columns({ children, min = 340, gap = 24 }: { children: ReactNode; min?: number; gap?: number }) {
  const wide = useWide();
  if (!wide) return <View style={{ gap: 14 }}>{children}</View>;
  const kids = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, alignItems: 'flex-start' }}>
      {kids.map((child, i) => (
        <View key={i} style={{ flexGrow: 1, flexShrink: 1, flexBasis: min, minWidth: 0, gap: 14 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

/** A grid of cards: 2–3 across on desktop, one per row on a phone. */
export function CardGrid({ children, min = 380 }: { children: ReactNode; min?: number }) {
  const wide = useWide();
  if (!wide) return <View style={{ gap: 14 }}>{children}</View>;
  const kids = (Array.isArray(children) ? children.flat() : [children]).filter(Boolean);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start' }}>
      {kids.map((child, i) => (
        <View key={i} style={{ flexGrow: 1, flexShrink: 1, flexBasis: min, minWidth: 0 }}>
          {child}
        </View>
      ))}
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
      aria-selected={on}
      onPress={() => {
        tick();
        onPress();
      }}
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
  deskWide: { paddingHorizontal: 24 },
  columnWide: { maxWidth: 1560, flexDirection: 'row' },
  sideTabs: { width: 168, paddingTop: 8, gap: 6 },
  brand: { fontFamily: fonts.handBold, fontSize: 26, lineHeight: 30, color: colors.paper, paddingHorizontal: 14, paddingBottom: 18 },
  sideTab: { minHeight: 52, paddingHorizontal: 18, justifyContent: 'center', borderTopLeftRadius: 12, borderBottomLeftRadius: 12 },
  sideTabText: { fontSize: 20 },
  paperWide: { borderTopLeftRadius: 12 },
  paperInnerWide: { padding: 32, paddingBottom: 48, gap: 18 },
  titleWide: { fontSize: 44, lineHeight: 52 },
  tabs: { flexDirection: 'row', gap: 3, paddingHorizontal: 4 },
  tab: { flexGrow: 1, alignItems: 'center', minHeight: 44, paddingHorizontal: 6, justifyContent: 'center', borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  searchTab: { width: 44, alignItems: 'center', minHeight: 44, justifyContent: 'center', borderTopLeftRadius: 10, borderTopRightRadius: 10 },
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
