import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { EMAIL_CODES_READY } from '../lib/config';
import { supabase } from '../lib/supabase';
import { colors, fonts } from '../lib/theme';
import { Field, InkButton } from './Field';
import { Body, Card, H2, Small } from './Journal';

/** Sign in with Apple (iPhone) or a 6-digit code sent by email (everywhere). */
export function SignIn() {
  const [appleOk, setAppleOk] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAppleOk).catch(() => {});
  }, []);

  async function apple() {
    setError('');
    try {
      const cred = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!cred.identityToken) throw new Error('Apple did not return a sign-in token.');
      const { error: err } = await supabase!.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
      if (err) throw err;
      // Apple only shares the name the first time; save it as the username if we got one.
      const given = cred.fullName?.givenName;
      if (given) {
        const { data } = await supabase!.auth.getUser();
        if (data.user) await supabase!.from('profiles').update({ username: given.slice(0, 24) }).eq('id', data.user.id);
      }
    } catch (e: any) {
      if (e?.code !== 'ERR_REQUEST_CANCELED') setError(e?.message ?? 'Apple sign-in failed.');
    }
  }

  async function guest() {
    setBusy(true);
    setError('');
    const { error: err } = await supabase!.auth.signInAnonymously({
      options: { data: name.trim() ? { username: name.trim() } : undefined },
    });
    setBusy(false);
    if (err) setError(err.message);
  }

  async function sendCode() {
    setBusy(true);
    setError('');
    const { error: err } = await supabase!.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, data: name.trim() ? { username: name.trim() } : undefined },
    });
    setBusy(false);
    if (err) setError(err.message);
    else setSent(true);
  }

  async function verify() {
    setBusy(true);
    setError('');
    const { error: err } = await supabase!.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setBusy(false);
    if (err) setError(err.message);
  }

  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  return (
    <View style={{ gap: 14 }}>
      <Body>Sign in to get your friend code, add friends, and share one live journal with your squad.</Body>

      {appleOk ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={12}
          style={{ height: 50 }}
          onPress={apple}
        />
      ) : null}

      <H2>{appleOk ? 'Or jump in as a guest' : 'Jump in as a guest'}</H2>
      <Small>No email needed. You still get a friend code. A guest account lives on this device only, so signing out or deleting the app loses it.</Small>
      <Field label="Hunter name" value={name} onChangeText={setName} maxLength={24} placeholder="What your squad sees" />
      <InkButton label={busy ? 'One sec…' : 'Play as guest'} onPress={guest} disabled={busy} />

      {EMAIL_CODES_READY ? (
        <>
      <H2>Or use your email</H2>
      {!sent ? (
        <>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
          <InkButton label={busy ? 'Sending…' : 'Email me a code'} onPress={sendCode} disabled={busy || !validEmail} />
        </>
      ) : (
        <>
          <Small>We sent a 6-digit code to {email.trim()}.</Small>
          <Field label="Code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} placeholder="123456" />
          <InkButton label={busy ? 'Checking…' : 'Sign in'} onPress={verify} disabled={busy || code.trim().length < 6} />
          <InkButton label="Use a different email" outline onPress={() => { setSent(false); setCode(''); }} />
        </>
      )}
        </>
      ) : null}

      {error ? (
        <Card tone="warn">
          <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.redInk }}>{error}</Text>
        </Card>
      ) : null}
    </View>
  );
}
