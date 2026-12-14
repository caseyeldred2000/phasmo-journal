import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ART_RATIO, GHOST_ART, GHOST_THUMB } from '../data/art';
import { DATA_VERSION } from '../data/ghosts';
import { APP_STORE_LIVE, APP_STORE_URL, DISCORD_URL, STUDIO_URL, SUPPORT_EMAIL } from '../lib/config';
import { colors, fonts } from '../lib/theme';

const FEATURES: { title: string; body: string; art: string }[] = [
  { title: 'Evidence that does the math', body: 'Tap what you found and all 30 ghosts narrow down as you go. It even tells you which tool to grab next.', art: 'spirit' },
  { title: 'Built for Nightmare', body: 'When evidence stays hidden, answer what you saw. Behavior questions, a smudge timer and a hunt counter cross off the rest.', art: 'yurei' },
  { title: 'Every ghost, explained', body: 'Plain-words pages for all 30: hard tests that prove it, hints that don’t, and how to survive the hunt.', art: 'banshee' },
  { title: 'Squad Sync', body: 'Add friends by code and share one live journal in a room. Everyone’s marks show up instantly.', art: 'twins' },
  { title: 'Gear and cursed objects', body: 'Every tool with buttons for PC, Xbox and PlayStation, every cursed possession, and every map.', art: 'raiju' },
  { title: 'Free, no ads, no tracking', body: 'Works offline in the van. No account needed unless you want to hunt with your squad.', art: 'shade' },
];

/** The website's front page. The app itself opens straight to the journal. */
export default function Home() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const cols = width >= 1000 ? 3 : width >= 640 ? 2 : 1;

  return (
    <ScrollView style={s.desk} contentContainerStyle={s.deskInner}>
      <View style={s.column}>
        <View style={s.nav}>
          <View>
            <Text style={s.brand}>Phasmo Journal</Text>
            <Text style={s.by}>by <Text style={{ color: '#8B2FD6' }}>AWKRD</Text> GAMING</Text>
          </View>
          <Link href="/journal" asChild>
            <Pressable accessibilityRole="link" style={s.navLink}>
              <Text style={s.navLinkText}>{width < 480 ? 'Journal →' : 'Open the journal →'}</Text>
            </Pressable>
          </Link>
        </View>

        <View style={[s.hero, wide && s.heroWide]}>
          <View style={[s.heroText, wide && { flex: 1.1 }]}>
            <Text style={[s.h1, !wide && s.h1Small]} accessibilityRole="header">
              The field journal for Phasmophobia hunters
            </Text>
            <Text style={s.lede}>
              Mark the evidence you find and the journal crosses off ghosts for you. When evidence runs out on Nightmare, answer what you saw. Hunting with friends? Share one live journal.
            </Text>
            <View style={s.ctaRow}>
              <Link href="/journal" asChild>
                <Pressable accessibilityRole="link" style={s.cta}>
                  <Text style={s.ctaText}>Open the journal</Text>
                </Pressable>
              </Link>
              {APP_STORE_LIVE ? (
                <Pressable accessibilityRole="link" onPress={() => Linking.openURL(APP_STORE_URL)} style={[s.cta, s.ctaGhost]}>
                  <Text style={[s.ctaText, { color: colors.paper }]}>Get the iPhone app</Text>
                </Pressable>
              ) : (
                <View style={[s.cta, s.ctaGhost, { opacity: 0.8 }]}>
                  <Text style={[s.ctaText, { color: colors.paperDim }]}>iPhone app coming soon</Text>
                </View>
              )}
            </View>
            <Text style={s.fine}>Free. Works in your browser on a second screen, on iPhone, and offline. Game data for {DATA_VERSION}.</Text>
          </View>

          <View style={[s.page, wide && { flex: 0.9 }]}>
            <Image source={GHOST_ART.wraith} style={s.pageArt} contentFit="contain" accessibilityLabel="Field sketch of a Wraith" />
            <Text style={s.pageNote}>We believe the ghost is a…</Text>
            <Text style={s.pageAnswer}>Wraith</Text>
            <Text style={s.pageWhy}>Never steps in salt. Sometimes teleports to a player.</Text>
          </View>
        </View>

        <View style={s.grid}>
          {FEATURES.map((f) => (
            <View key={f.title} style={[s.feature, { width: cols === 1 ? '100%' : cols === 2 ? '48.5%' : '31.8%' }]}>
              <Image source={GHOST_THUMB[f.art]} style={s.featureArt} contentFit="contain" accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={s.featureTitle} accessibilityRole="header">{f.title}</Text>
              <Text style={s.featureBody}>{f.body}</Text>
            </View>
          ))}
        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>
            Phasmo Journal is an unofficial fan companion. It is not made, endorsed or supported by Kinetic Games. Phasmophobia is a trademark of Kinetic Games. Ghost sketches are original art made for this journal.
          </Text>
          <View style={s.footerLinks}>
            <Link href="/privacy" style={s.footerLink}>Privacy</Link>
            <Link href="/support" style={s.footerLink}>Support</Link>
            <Text style={s.footerLink} selectable>{SUPPORT_EMAIL}</Text>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(DISCORD_URL)}><Text style={s.footerLink}>Community Discord (18+)</Text></Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(STUDIO_URL)}><Text style={s.footerLink}>awkrdgaming.com</Text></Pressable>
          </View>
          <Text style={s.footerText}>© 2026 AWKRD GAMING. Made by AWKRD GAMING.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

export { ErrorBoundary } from '../components/ErrorPage';

const s = StyleSheet.create({
  desk: { flex: 1, backgroundColor: '#050505' },
  deskInner: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 48 },
  column: { width: '100%', maxWidth: 1120, alignSelf: 'center', gap: 28 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  brand: { fontFamily: fonts.handBold, fontSize: 26, color: colors.paper },
  by: { fontFamily: fonts.display, fontSize: 15, letterSpacing: 1.5, color: '#8F8F8F', marginTop: -2 },
  navLink: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  navLinkText: { fontFamily: fonts.hand, fontSize: 18, color: colors.paperDim, textDecorationLine: 'underline' },
  hero: { gap: 24 },
  heroWide: { flexDirection: 'row', alignItems: 'center', gap: 40 },
  heroText: { gap: 16 },
  h1: { fontFamily: fonts.handBold, fontSize: 56, lineHeight: 62, color: colors.paper },
  h1Small: { fontSize: 40, lineHeight: 46 },
  lede: { fontFamily: fonts.body, fontSize: 18, lineHeight: 28, color: colors.paperDim, maxWidth: 560 },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cta: { minHeight: 52, paddingHorizontal: 22, borderRadius: 12, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  ctaGhost: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.paperDim },
  ctaText: { fontFamily: fonts.handBold, fontSize: 20, color: colors.ink },
  fine: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: '#A8987A' },
  page: { backgroundColor: colors.paper, borderRadius: 14, padding: 22, gap: 4, transform: [{ rotate: '-1.2deg' }] },
  pageArt: { width: '100%', aspectRatio: ART_RATIO },
  pageNote: { fontFamily: fonts.hand, fontSize: 18, color: colors.inkSoft },
  pageAnswer: { fontFamily: fonts.handBold, fontSize: 34, color: colors.ink },
  pageWhy: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between' },
  feature: { backgroundColor: colors.paper, borderRadius: 12, padding: 18, gap: 6 },
  featureArt: { width: 144, height: 108, alignSelf: 'flex-start', marginLeft: -8 },
  featureTitle: { fontFamily: fonts.handBold, fontSize: 23, color: colors.ink },
  featureBody: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  footer: { borderTopWidth: 1, borderTopColor: '#3A3128', paddingTop: 18, gap: 10 },
  footerText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: '#A8987A', maxWidth: 760 },
  footerLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  footerLink: { fontFamily: fonts.body, fontSize: 14, color: colors.paperDim, textDecorationLine: 'underline' },
});
