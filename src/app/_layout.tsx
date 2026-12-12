import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { BrandSplash } from '../components/BrandSplash';
import { Tour } from '../components/Tour';
import { UpdateBanner } from '../components/UpdateBanner';
import { AuthProvider } from '../lib/auth';
import { InvestigationProvider } from '../lib/store';
import { colors } from '../lib/theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({ Kalam_400Regular, Kalam_700Bold, Inter_400Regular, Inter_600SemiBold, BebasNeue_400Regular, ...Ionicons.font });
  const [splash, setSplash] = useState(() => wantSplash());
  // The single-file web preview ships its fonts inline, so it doesn't wait for font files.
  const inlineFonts = Platform.OS === 'web' && (globalThis as any).__PJ_INLINE_FONTS__ === true;

  if (!loaded && !error && !inlineFonts) return <View style={{ flex: 1, backgroundColor: colors.desk }} />;

  return (
    <AuthProvider>
    <InvestigationProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: colors.desk } }}>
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
        <Stack.Screen name="search" options={{ title: 'Search · Phasmo Journal' }} />
        <Stack.Screen name="about" options={{ title: 'About · Phasmo Journal', animation: 'slide_from_right' }} />
      </Stack>
      {splash ? <BrandSplash onDone={() => setSplash(false)} /> : <Tour />}
      <UpdateBanner />
    </InvestigationProvider>
    </AuthProvider>
  );
}

/** The AWKRD loading screen: every launch in the app, once per visit on the website journal. */
function wantSplash() {
  if (Platform.OS !== 'web') return true;
  try {
    if (typeof window === 'undefined' || window.location.pathname === '/') return false;
    if (window.sessionStorage.getItem('pj-splash')) return false;
    window.sessionStorage.setItem('pj-splash', '1');
    return true;
  } catch {
    return false;
  }
}

// Last resort if the layout itself fails; each screen also has its own.
export { ErrorBoundary } from '../components/ErrorPage';
