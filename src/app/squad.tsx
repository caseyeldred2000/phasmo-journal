import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { Field, InkButton } from '../components/Field';
import { GuestUpgrade } from '../components/GuestUpgrade';
import { Body, Card, H2, JournalPage, Small, TextButton } from '../components/Journal';
import { OfflineNote } from '../components/OfflineNote';
import { SignIn } from '../components/SignIn';
import { useAuth } from '../lib/auth';
import { useInvestigation } from '../lib/store';
import { backendConfigured, supabase, type FriendRow } from '../lib/supabase';
import { colors, fonts } from '../lib/theme';

const ADD_RESULT: Record<string, string> = {
  sent: 'Friend request sent.',
  accepted: 'They had already added you. You’re friends now!',
  exists: 'You’re already friends, or a request is waiting.',
  not_found: 'No hunter has that code. Check it and try again.',
  self: 'That’s your own code.',
};

export default function SquadScreen() {
  const { ready, session, profile } = useAuth();

  return (
    <JournalPage title="Squad">
      {backendConfigured ? <OfflineNote /> : null}
      {!backendConfigured ? (
        <Card tone="warn">
          <Text style={s.cardTitle}>Squad Sync isn’t switched on in this build</Text>
          <Small style={{ color: colors.redInk }}>Everything else in the journal works offline. Squad needs the app’s online service, which isn’t connected yet.</Small>
        </Card>
      ) : !ready ? (
        <Small>Opening your squad…</Small>
      ) : !session ? (
        <SignIn />
      ) : !profile ? (
        <Small>Setting up your hunter profile…</Small>
      ) : (
        <SquadHome />
      )}
    </JournalPage>
  );
}

function SquadHome() {
  const { profile, refreshProfile, signOut, session } = useAuth();
  const isGuest = !!(session?.user as any)?.is_anonymous;
  const { difficultyId } = useInvestigation();
  const [friends, setFriends] = useState<FriendRow[]>([]);
  const [friendCode, setFriendCode] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase!.rpc('friends_overview');
    setFriends((data as FriendRow[]) ?? []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      const t = setInterval(load, 8000);
      return () => clearInterval(t);
    }, [load]),
  );

  if (!profile) return null;
  const needsName = profile.username.startsWith('Hunter');
  const incoming = friends.filter((f) => f.status === 'pending' && f.incoming);
  const outgoing = friends.filter((f) => f.status === 'pending' && !f.incoming);
  const accepted = friends.filter((f) => f.status === 'accepted');

  async function addFriend() {
    setBusy(true);
    const { data, error } = await supabase!.rpc('send_friend_request', { code: friendCode });
    setBusy(false);
    setMsg(error ? error.message : ADD_RESULT[data as string] ?? 'Done.');
    if (!error) {
      setFriendCode('');
      load();
    }
  }

  async function respond(id: string, accept: boolean) {
    await supabase!.rpc('respond_friend_request', { requester: id, accept });
    load();
  }

  async function createRoom() {
    setBusy(true);
    const { data, error } = await supabase!.rpc('create_room', { difficulty: difficultyId });
    setBusy(false);
    if (error) return setMsg(error.message);
    router.push({ pathname: '/room/[code]', params: { code: data as string } });
  }

  async function joinRoom(code: string) {
    setBusy(true);
    const { data, error } = await supabase!.rpc('join_room', { room_code: code });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (!data) return setMsg('That room doesn’t exist or has ended.');
    router.push({ pathname: '/room/[code]', params: { code: code.trim().toUpperCase() } });
  }

  async function saveName() {
    const { error } = await supabase!.from('profiles').update({ username: name.trim() }).eq('id', profile!.id);
    if (error) setMsg('Names need 2–24 characters.');
    else {
      setName('');
      refreshProfile();
    }
  }

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Small>Signed in as</Small>
        <Text style={s.name}>{profile.username}</Text>
        <Small>YOUR FRIEND CODE</Small>
        <Text style={s.code} selectable>{profile.friend_code}</Text>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <InkButton label="Copy" outline onPress={() => Clipboard.setStringAsync(profile.friend_code)} />
          </View>
          <View style={{ flex: 1 }}>
            <InkButton
              label="Share"
              outline
              onPress={() => Share.share({ message: `Add me on Phasmo Journal! My friend code is ${profile.friend_code}` })}
            />
          </View>
        </View>
      </Card>

      {needsName ? (
        <View style={{ gap: 8 }}>
          <Field label="Pick a hunter name your squad will see" value={name} onChangeText={setName} maxLength={24} />
          <InkButton label="Save name" onPress={saveName} disabled={name.trim().length < 2} />
        </View>
      ) : null}

      {incoming.length ? (
        <>
          <H2>Friend requests</H2>
          {incoming.map((f) => (
            <View key={f.friend_id} style={s.friendRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.friendName}>{f.username}</Text>
                <Small>{f.friend_code} wants to be friends</Small>
              </View>
              <View style={s.row}>
                <InkButton label="Accept" onPress={() => respond(f.friend_id, true)} />
                <InkButton label="No" outline onPress={() => respond(f.friend_id, false)} />
              </View>
            </View>
          ))}
        </>
      ) : null}

      <H2>Play together</H2>
      <InkButton label={busy ? 'Working…' : 'Create a room'} onPress={createRoom} disabled={busy} />
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Field label="Room code" value={roomCode} onChangeText={setRoomCode} autoCapitalize="characters" maxLength={5} placeholder="ABCDE" />
        </View>
        <View style={{ justifyContent: 'flex-end' }}>
          <InkButton label="Join" outline onPress={() => joinRoom(roomCode)} disabled={busy || roomCode.trim().length !== 5} />
        </View>
      </View>

      <H2>Add a friend</H2>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Field label="Their friend code" value={friendCode} onChangeText={setFriendCode} autoCapitalize="characters" placeholder="PJ-XXXXXX" maxLength={9} />
        </View>
        <View style={{ justifyContent: 'flex-end' }}>
          <InkButton label="Add" onPress={addFriend} disabled={busy || friendCode.trim().length < 9} />
        </View>
      </View>
      {msg ? <Small style={{ color: colors.redInk }}>{msg}</Small> : null}

      <H2>Friends ({accepted.length})</H2>
      {accepted.length === 0 ? <Body>No friends yet. Share your code with your squad.</Body> : null}
      {accepted.map((f) => (
        <View key={f.friend_id} style={s.friendRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.friendName}>{f.username}</Text>
            <Small>{f.room_code ? `In room ${f.room_code}` : f.friend_code}</Small>
          </View>
          {f.room_code ? <InkButton label="Join" onPress={() => joinRoom(f.room_code!)} /> : null}
        </View>
      ))}
      {outgoing.length ? <Small>Waiting on: {outgoing.map((f) => f.username).join(', ')}</Small> : null}

      {isGuest ? <GuestUpgrade /> : null}
      {isGuest ? <Small>Signing out of a guest account deletes its friend code and friends for good.</Small> : null}
      <TextButton label="Sign out" onPress={signOut} />

      <H2>Your account</H2>
      {!confirmDelete ? (
        <TextButton label="Delete my account" onPress={() => setConfirmDelete(true)} />
      ) : (
        <Card tone="warn">
          <Text style={s.cardTitle}>Delete your account?</Text>
          <Small style={{ color: colors.redInk }}>
            This permanently removes your hunter name, friend code, friends, and any rooms you host. It can’t be undone. Your offline journal on this device stays.
          </Small>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <InkButton
                label={busy ? 'Deleting…' : 'Delete forever'}
                disabled={busy}
                onPress={async () => {
                  setBusy(true);
                  const { error } = await supabase!.rpc('delete_my_account');
                  setBusy(false);
                  if (error) {
                    setMsg('Couldn’t delete your account. Check your connection and try again.');
                    return;
                  }
                  setConfirmDelete(false);
                  await signOut();
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <InkButton label="Keep it" outline onPress={() => setConfirmDelete(false)} />
            </View>
          </View>
        </Card>
      )}
      <View style={s.row}>
        <TextButton label="Privacy policy" onPress={() => router.push('/privacy')} />
        <TextButton label="Support" onPress={() => router.push('/support')} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  cardTitle: { fontFamily: fonts.handBold, fontSize: 19, color: colors.redInk },
  name: { fontFamily: fonts.handBold, fontSize: 24, color: colors.ink },
  code: { fontFamily: fonts.bodyBold, fontSize: 26, letterSpacing: 1, color: colors.ink, marginBottom: 6 },
  friendRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottomWidth: 1, borderBottomColor: colors.paperDim, paddingVertical: 6 },
  friendName: { fontFamily: fonts.handBold, fontSize: 20, color: colors.ink },
});

export { ErrorBoundary } from '../components/ErrorPage';
