import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { Tour } from '../components/Tour';
import { UpdateBanner } from '../components/UpdateBanner';
import { AuthProvider } from '../lib/auth';
import { InvestigationProvider } from '../lib/store';
import { colors } from '../lib/theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({ Kalam_400Regular, Kalam_700Bold, Inter_400Regular, Inter_600SemiBold });
  // The single-file web preview ships its fonts inline, so it doesn't wait for font files.
  const inlineFonts = Platform.OS === 'web' && (globalThis as any).__PJ_INLINE_FONTS__ === true;

  if (!loaded && !error && !inlineFonts) return <View style={{ flex: 1, backgroundColor: colors.desk }} />;

  return (
    <AuthProvider>
    <InvestigationProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.desk } }}>
        <Stack.Screen name="index" options={{ title: Platform.OS === 'web' ? 'Phasmo Journal · Evidence tracker & ghost guide' : 'Evidence · Phasmo Journal' }} />
        <Stack.Screen name="journal" options={{ title: 'Evidence · Phasmo Journal' }} />
        <Stack.Screen name="ghosts" options={{ title: 'Ghosts · Phasmo Journal' }} />
        <Stack.Screen name="ghost/[id]" options={{ title: 'Ghost · Phasmo Journal', animation: 'slide_from_right' }} />
        <Stack.Screen name="gear" options={{ title: 'Gear · Phasmo Journal' }} />
        <Stack.Screen name="learn" options={{ title: 'Learn · Phasmo Journal' }} />
        <Stack.Screen name="squad" options={{ title: 'Squad · Phasmo Journal' }} />
        <Stack.Screen name="room/[code]" options={{ title: 'Room · Phasmo Journal', animation: 'slide_from_right' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy · Phasmo Journal' }} />
        <Stack.Screen name="support" options={{ title: 'Support · Phasmo Journal' }} />
        <Stack.Screen name="search" options={{ title: 'Search · Phasmo Journal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="about" options={{ title: 'About · Phasmo Journal', animation: 'slide_from_right' }} />
      </Stack>
      <Tour />
      <UpdateBanner />
    </InvestigationProvider>
    </AuthProvider>
  );
}

// Last resort if the layout itself fails; each screen also has its own.
export { ErrorBoundary } from '../components/ErrorPage';
