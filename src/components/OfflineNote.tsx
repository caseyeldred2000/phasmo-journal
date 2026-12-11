import { useNetworkState } from 'expo-network';
import { Text } from 'react-native';
import { colors, fonts } from '../lib/theme';
import { Card, Small } from './Journal';

/**
 * A heads-up for the online parts of the app (Squad). Hidden while connected.
 * `always` shows it regardless, for screens that already know a request failed.
 */
export function OfflineNote({ always = false }: { always?: boolean }) {
  const net = useNetworkState();
  const offline = net.isConnected === false || net.isInternetReachable === false;
  if (!offline && !always) return null;
  return (
    <Card tone="warn">
      <Text style={{ fontFamily: fonts.handBold, fontSize: 18, color: colors.redInk }}>{offline ? 'You’re offline' : 'Connection trouble'}</Text>
      <Small style={{ color: colors.redInk }}>
        Squad needs the internet to sync. Your own journal, ghost pages and gear guide all keep working offline.
      </Small>
    </Card>
  );
}
