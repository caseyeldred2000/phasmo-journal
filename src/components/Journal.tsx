import Ionicons from '@expo/vector-icons/Ionicons';
import { router, usePathname } from 'expo-router';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tick } from '../lib/haptics';
import { EVIDENCE_PATH, useWide } from '../lib/layout';
import { backendConfigured } from '../lib/supabase';
import { STUDIO_URL } from '../lib/config';
import { brand, colors, fonts, MAX_WIDTH } from '../lib/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { label: string; path: string; icon: IconName; iconOn: IconName }[] = [
  { label: 'Evidence', path: EVIDENCE_PATH, icon: 'finger-print-outline', iconOn: 'finger-print' },
  { label: 'Ghosts', path: '/ghosts', icon: 'skull-outline', iconOn: 'skull' },
  { label: 'Gear', path: '/gear', icon: 'flashlight-outline', iconOn: 'flashlight' },
  { label: 'Learn', path: '/learn', icon: 'book-outline', iconOn: 'book' },
  { label: 'Squad', path: '/squad', icon: 'people-outline', iconOn: 'people' },
  { label: 'Search', path: '/search', icon: 'search-outline', iconOn: 'search' },
];

const VISIBLE_TABS = TABS.filter((t) => t.path !== '/squad' || backendConfigured);

function activeTab(pathname: string) {
  if (pathname.startsWith('/search')) return '/search';
  if (pathname.startsWith('/ghost')) return '/ghosts';
  if (pathname.startsWith('/room')) return '/squad';
  if (pathname.startsWith('/privacy') || pathname.startsWith('/support') || pathname.startsWith('/about')) return '/learn';
  return TABS.find((t) => t.path !== '/' && pathname.startsWith(t.path))?.path ?? EVIDENCE_PATH;
}

/** Fades and lifts the page in, so moving between screens feels smooth. */
function usePageIn() {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [v]);
  return { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] };
}

/** "PHASMO JOURNAL" in the AWKRD style: white and purple display type. */
export function Wordmark({ size = 24 }: { size?: number }) {
  return (
    <Text style={[styles.wordmark, { fontSize: size, lineHeight: size * 1.05 }]} accessibilityRole="header" accessibilityLabel="Phasmo Journal">
      PHASMO <Text style={{ color: brand.purple }}>JOURNAL</Text>
    </Text>
  );
}

/** The app frame: a dark brand header, one journal page, and the tab bar. */
export function JournalPage({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const current = activeTab(pathname);
  const wide = useWide();
  const pageIn = usePageIn();

  const go = (path: string) => {
    if (path === current) return;
    tick();
    router.replace(path as never);
  };

  const page = (
    <Animated.View style={[styles.paper, wide && styles.paperWide, pageIn]}>
      <ScrollView contentContainerStyle={[styles.paperInner, wide && styles.paperInnerWide]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, wide && styles.titleWide]} accessibilityRole="header">{title}</Text>
          {right}
        </View>
        {children}
      </ScrollView>
    </Animated.View>
  );

  if (wide) {
    return (
      <View style={[styles.desk, styles.deskWide, { paddingTop: insets.top + 20, paddingBottom: Math.max(insets.bottom, 20) }]}>
        <View style={[styles.column, styles.columnWide]}>
          <View style={styles.sideNav} accessibilityRole="tablist">
            <View style={styles.sideBrand}>
              <Wordmark size={36} />
              <Text style={styles.byline}>by <Text style={{ color: brand.purple }}>AWKRD</Text> GAMING</Text>
            </View>
            {VISIBLE_TABS.map((t) => {
              const on = t.path === current;
              return (
                <Pressable
                  key={t.path}
                  accessibilityRole="tab"
                  accessibilityLabel={t.label}
                  accessibilityState={{ selected: on }}
                  aria-selected={on}
                  onPress={() => go(t.path)}
                  style={({ pressed }) => [styles.sideItem, on && styles.sideItemOn, pressed && styles.pressed]}
                >
                  <Ionicons name={on ? t.iconOn : t.icon} size={20} color={on ? brand.neon : brand.muted} />
                  <Text style={[styles.sideLabel, on && styles.sideLabelOn]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {page}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.desk, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Wordmark size={24} />
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="AWKRD GAMING website"
          hitSlop={10}
          onPress={() => Linking.openURL(STUDIO_URL).catch(() => {})}
          style={({ pressed }) => pressed && { opacity: 0.6 }}
        >
          <Text style={styles.headerBy}>AWKRD GAMING</Text>
        </Pressable>
      </View>
      <View style={styles.column}>{page}</View>
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]} accessibilityRole="tablist">
        {VISIBLE_TABS.map((t) => {
          const on = t.path === current;
          return (
            <Pressable
              key={t.path}
              accessibilityRole="tab"
              accessibilityLabel={t.label}
              accessibilityState={{ selected: on }}
              aria-selected={on}
              onPress={() => go(t.path)}
              style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
            >
              <View style={[styles.tabPill, on && styles.tabPillOn]}>
                <Ionicons name={on ? t.iconOn : t.icon} size={22} color={on ? brand.neon : brand.muted} />
              </View>
              <Text style={[styles.tabLabel, on && styles.tabLabelOn]} numberOfLines={1}>{t.label}</Text>
            </Pressable>
          );
        })}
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
      style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}>
      <Text style={styles.textButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  desk: { flex: 1, backgroundColor: brand.black },
  column: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 8 },
  deskWide: { paddingHorizontal: 24 },
  columnWide: { maxWidth: 1560, flexDirection: 'row', gap: 20, paddingHorizontal: 0 },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  headerBy: { fontFamily: fonts.display, fontSize: 14, letterSpacing: 1.5, color: brand.muted },
  wordmark: { fontFamily: fonts.display, color: brand.text, letterSpacing: 1.5 },
  byline: { fontFamily: fonts.display, fontSize: 15, letterSpacing: 1.5, color: brand.muted, marginTop: 2 },
  tabBar: { flexDirection: 'row', backgroundColor: brand.bar, borderTopWidth: 1, borderTopColor: brand.line, paddingTop: 6, marginTop: 8 },
  tabItem: { flex: 1, alignItems: 'center', gap: 2, minHeight: 50 },
  tabPill: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tabPillOn: { backgroundColor: 'rgba(57, 255, 20, 0.12)' },
  tabLabel: { fontFamily: fonts.body, fontSize: 10.5, color: brand.muted },
  tabLabelOn: { fontFamily: fonts.bodyBold, color: brand.text },
  sideNav: { width: 220, paddingTop: 4, gap: 4 },
  sideBrand: { paddingHorizontal: 12, paddingBottom: 22 },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: 'transparent' },
  sideItemOn: { backgroundColor: brand.panel, borderLeftColor: brand.neon },
  sideLabel: { fontFamily: fonts.body, fontSize: 16, color: brand.muted },
  sideLabelOn: { fontFamily: fonts.bodyBold, color: brand.text },
  pressed: { opacity: 0.72, transform: [{ scale: 0.97 }] },
  paper: { flex: 1, backgroundColor: colors.paper, borderRadius: 16, overflow: 'hidden' },
  paperWide: { borderRadius: 16 },
  paperInner: { padding: 18, paddingBottom: 40, gap: 14 },
  paperInnerWide: { padding: 32, paddingBottom: 48, gap: 18 },
  titleWide: { fontSize: 44, lineHeight: 52 },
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
