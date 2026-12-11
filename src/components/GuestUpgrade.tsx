import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Platform, Text } from 'react-native';
import { supabase } from '../lib/supabase';
import { colors, fonts } from '../lib/theme';
import { Card, Small } from './Journal';

/**
 * For guests on iPhone: link Sign in with Apple to the guest account so the
 * friend code, friends and name survive a new phone or a reinstall.
 */
export function GuestUpgrade() {
  const [available, setAvailable] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAvailable).catch(() => {});
  }, []);

  if (!available || !supabase) return null;

  async function link() {
    setMsg('');
    try {
      const cred = await AppleAuthentication.signInAsync({ requestedScopes: [] });
      if (!cred.identityToken) throw new Error('Apple did not return a sign-in token.');
      const { error } = await supabase!.auth.linkIdentity({ provider: 'apple', token: cred.identityToken });
      if (error) throw error;
      setMsg('Linked. Use Sign in with Apple to open this account on any iPhone.');
    } catch (e: any) {
      if (e?.code === 'ERR_REQUEST_CANCELED') return;
      const text = String(e?.message ?? '');
      setMsg(
        /already|exists|linked/i.test(text)
          ? 'That Apple ID already has its own Phasmo Journal account. To use it instead, sign out and pick Sign in with Apple.'
          : 'Couldn’t link Apple right now. Check your connection and try again.',
      );
    }
  }

  return (
    <Card>
      <Text style={{ fontFamily: fonts.handBold, fontSize: 19, color: colors.ink }}>Keep this account</Text>
      <Small>
        You’re playing as a guest, so this account only lives on this phone. Link Sign in with Apple to keep your friend code, friends and name if you switch phones.
      </Small>
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
        cornerRadius={12}
        style={{ height: 48 }}
        onPress={link}
      />
      {msg ? <Small style={{ color: colors.redInk }}>{msg}</Small> : null}
    </Card>
  );
}
