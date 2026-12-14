import * as Application from 'expo-application';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { InkButton } from '../components/Field';
import { Body, Card, H2, JournalPage, Small, TextButton } from '../components/Journal';
import { News } from '../components/News';
import { DATA_VERSION } from '../data/ghosts';
import { WHATS_NEW } from '../data/whatsNew';
import { APP_NAME, APP_STORE_URL, DISCORD_URL, PHASMO_DISCORD_URL, SITE_URL, STUDIO, STUDIO_URL, SUPPORT_EMAIL } from '../lib/config';
import { WRITE_REVIEW_URL } from '../lib/review';
import { brand, colors, fonts } from '../lib/theme';

function versionLine() {
  const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '1.0.0';
  const build = Application.nativeBuildVersion;
  return build ? `Version ${version} (build ${build})` : `Version ${version}`;
}

function updateLine() {
  if (Platform.OS === 'web' || !Updates.isEnabled || Updates.isEmbeddedLaunch || !Updates.createdAt) return null;
  return `Running the update from ${Updates.createdAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export default function AboutScreen() {
  const [note, setNote] = useState('');
  const shareText = `${APP_NAME}: a free evidence tracker and ghost guide for Phasmophobia. ${Platform.OS === 'ios' ? APP_STORE_URL : SITE_URL}`;

  async function share() {
    setNote('');
    try {
      await Share.share({ message: shareText });
    } catch {
      await Clipboard.setStringAsync(shareText).catch(() => {});
      setNote('Link copied. Paste it to your squad.');
    }
  }

  function report() {
    const body = `What's wrong (ghost, tool or page):\n\nWhat it should say:\n\n\n${versionLine()} · game data ${DATA_VERSION} · ${Platform.OS}`;
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Wrong info in Phasmo Journal')}&body=${encodeURIComponent(body)}`;
    Linking.openURL(url).catch(() => setNote(`Email us at ${SUPPORT_EMAIL}`));
  }

  const update = updateLine();

  return (
    <JournalPage title="About">
      <TextButton label="← Learn" onPress={() => (router.canGoBack() ? router.back() : router.replace('/learn'))} />

      <Card>
        <Text style={s.app}>{APP_NAME}</Text>
        <Small>{versionLine()}</Small>
        <Small>Game data: {DATA_VERSION}</Small>
        {update ? <Small>{update}</Small> : null}
      </Card>

      <View style={{ gap: 8 }}>
        {Platform.OS === 'ios' ? <InkButton label="Rate it on the App Store" onPress={() => Linking.openURL(WRITE_REVIEW_URL).catch(() => {})} /> : null}
        <InkButton label="Share with your squad" outline onPress={share} />
        <InkButton label="Report wrong info" outline onPress={report} />
        {note ? <Small style={{ color: colors.redInk }}>{note}</Small> : null}
      </View>

      <News />

      <H2>What’s new</H2>
      {WHATS_NEW.map((r) => (
        <View key={r.version} style={{ gap: 4 }}>
          <Text style={s.release}>Version {r.version} · {r.date}</Text>
          {r.items.map((item) => (
            <Body key={item}>• {item}</Body>
          ))}
        </View>
      ))}

      <H2>Credits</H2>
      <Card style={{ backgroundColor: brand.black, borderColor: brand.line }}>
        <Text style={s.studio}>AWKRD <Text style={{ color: brand.purple }}>GAMING</Text></Text>
        <Small style={{ color: brand.muted }}>{APP_NAME} is made by {STUDIO}, a crew of players who want more than solo queues.</Small>
        <View style={s.row}>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(DISCORD_URL).catch(() => {})} style={({ pressed }) => [s.discord, pressed && { opacity: 0.8 }]}>
            <Ionicons name="logo-discord" size={18} color={brand.black} />
            <Text style={s.discordText}>COMMUNITY DISCORD (18+)</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(PHASMO_DISCORD_URL).catch(() => {})} style={({ pressed }) => [s.discord, { backgroundColor: brand.purple }, pressed && { opacity: 0.8 }]}>
            <Ionicons name="logo-discord" size={18} color={brand.text} />
            <Text style={[s.discordText, { color: brand.text }]}>OFFICIAL PHASMOPHOBIA DISCORD</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(STUDIO_URL).catch(() => {})} style={({ pressed }) => [s.site, pressed && { opacity: 0.8 }]}>
            <Text style={s.siteText}>AWKRDGAMING.COM</Text>
          </Pressable>
        </View>
      </Card>
      <Body>Made for every squad that’s ever argued over orbs. The ghost sketches are original art drawn for this journal.</Body>
      <Small>
        {APP_NAME} is an unofficial fan companion. It is not made, endorsed or supported by Kinetic Games. Phasmophobia is a trademark of Kinetic Games.
      </Small>
      <View style={s.row}>
        <TextButton label="Privacy policy" onPress={() => router.push('/privacy')} />
        <TextButton label="Support" onPress={() => router.push('/support')} />
      </View>
    </JournalPage>
  );
}

const s = StyleSheet.create({
  app: { fontFamily: fonts.handBold, fontSize: 26, color: colors.ink },
  release: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.inkSoft },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  studio: { fontFamily: fonts.display, fontSize: 30, letterSpacing: 2, color: brand.text },
  discord: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 16, borderRadius: 10, backgroundColor: brand.neon },
  discordText: { fontFamily: fonts.display, fontSize: 18, letterSpacing: 1.2, color: brand.black },
  site: { minHeight: 44, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1.5, borderColor: brand.purple, justifyContent: 'center' },
  siteText: { fontFamily: fonts.display, fontSize: 18, letterSpacing: 1.2, color: brand.text },
});

export { ErrorBoundary } from '../components/ErrorPage';
