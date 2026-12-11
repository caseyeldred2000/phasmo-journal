import { Text, View } from 'react-native';
import { Body, H2, JournalPage, Small } from '../components/Journal';
import { APP_NAME, POLICY_DATE, SUPPORT_EMAIL } from '../lib/config';
import { colors, fonts } from '../lib/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6, maxWidth: 760 }}>
      <H2>{title}</H2>
      {children}
    </View>
  );
}

export default function PrivacyScreen() {
  return (
    <JournalPage title="Privacy policy">
      <Small>Last updated {POLICY_DATE}</Small>
      <Body style={{ maxWidth: 760 }}>
        {APP_NAME} is a fan-made companion for the game Phasmophobia. It’s not made by or affiliated with Kinetic Games. This page explains what the app stores and why.
      </Body>

      <Section title="Without an account">
        <Body>
          The journal works without signing in. Your evidence marks, answers, timers, difficulty and platform choice are saved only on your device so they’re still there when you reopen the app. None of it is sent to us.
        </Body>
        <Body>
          The app does download two things: short news posts about game patches and app updates, and new versions of the app’s content. Those requests carry the app version and platform, nothing about you.
        </Body>
      </Section>

      <Section title="If you use Squad">
        <Body>Squad needs an account so friends can find you. When you sign in we store:</Body>
        <Body>• Your email address, or the private sign-in token from Sign in with Apple (Apple may give us a relay address instead of your real email)</Body>
        <Body>• The hunter name you choose and your friend code</Body>
        <Body>• Your friends and friend requests</Body>
        <Body>• Rooms you create or join, and what happens in them: evidence marks, hunt counts, smudge timers and the activity feed</Body>
        <Body>Other players see only your hunter name, your friend code and what you do in rooms you share with them. They never see your email.</Body>
        <Body>Rooms close by themselves after 12 hours without activity. A closed room and everything that happened in it is deleted 7 days later.</Body>
      </Section>

      <Section title="Where it’s kept">
        <Body>
          Squad data and news posts are stored with Supabase, the database service the app runs on. App updates are delivered by Expo. We use these services only to run the app. We don’t sell your data, show ads, or use tracking or analytics.
        </Body>
      </Section>

      <Section title="Deleting your data">
        <Body>
          In the app, open Squad and tap “Delete my account”. That permanently removes your account, hunter name, friend code, friends and the rooms you host, right away. To clear the offline journal, use “New contract” or delete the app.
        </Body>
      </Section>

      <Section title="Kids">
        <Body>{APP_NAME} isn’t directed at children under 13, and we don’t knowingly collect their information.</Body>
      </Section>

      <Section title="Changes and contact">
        <Body>If this policy changes, we’ll update the date at the top. Questions or requests:</Body>
        <Text selectable style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink }}>{SUPPORT_EMAIL}</Text>
      </Section>
    </JournalPage>
  );
}

export { ErrorBoundary } from '../components/ErrorPage';
