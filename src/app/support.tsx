import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Body, Card, H2, JournalPage, Small, TextButton } from '../components/Journal';
import { DATA_VERSION } from '../data/ghosts';
import { APP_NAME, SUPPORT_EMAIL } from '../lib/config';
import { colors, fonts } from '../lib/theme';

const FAQ: { q: string; a: string }[] = [
  {
    q: 'The app picked the wrong ghost. What happened?',
    a: 'Usually one evidence was marked wrong, or a question was answered on a hunch. Set anything you’re unsure of back to “Not sure”. If it still crossed out the right ghost, email us which question did it so we can fix that test.',
  },
  {
    q: 'Why does Nightmare stop suggesting evidence?',
    a: 'On Nightmare one evidence is always hidden, so once you have two there’s none left to find. The questions take over from there.',
  },
  {
    q: 'Is the ghost info up to date?',
    a: `It covers game version ${DATA_VERSION}. We update it after big patches.`,
  },
  {
    q: 'My friend code or room isn’t working.',
    a: 'Check you’re both signed in and online. Room codes are 5 letters, friend codes start with PJ-. Rooms end when the host ends them.',
  },
  {
    q: 'How do I delete my account?',
    a: 'Squad → Delete my account. It’s immediate and permanent.',
  },
];

export default function SupportScreen() {
  return (
    <JournalPage title="Support">
      <Body style={{ maxWidth: 760 }}>Questions, bugs, or a ghost the journal got wrong? We read every email.</Body>
      <Card>
        <Small>Email</Small>
        <Text selectable style={{ fontFamily: fonts.bodyBold, fontSize: 18, color: colors.ink }}>{SUPPORT_EMAIL}</Text>
        <Small>A screenshot of your journal helps a lot.</Small>
      </Card>

      <H2>Common questions</H2>
      <View style={{ gap: 12, maxWidth: 760 }}>
        {FAQ.map((f) => (
          <View key={f.q} style={{ gap: 2 }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink }}>{f.q}</Text>
            <Body>{f.a}</Body>
          </View>
        ))}
      </View>

      <TextButton label="Privacy policy" onPress={() => router.push('/privacy')} />
      <Small>{APP_NAME} is an unofficial fan companion for Phasmophobia and is not affiliated with Kinetic Games.</Small>
    </JournalPage>
  );
}

export { ErrorBoundary } from '../components/ErrorPage';
