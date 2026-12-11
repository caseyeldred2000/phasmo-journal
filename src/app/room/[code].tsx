import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EvidenceBoard } from '../../components/EvidenceBoard';
import { InkButton } from '../../components/Field';
import { HuntTools } from '../../components/HuntTools';
import { Body, Card, H2, JournalPage, Small, TextButton } from '../../components/Journal';
import { OfflineNote } from '../../components/OfflineNote';
import { EVIDENCE_BY_ID, type EvidenceId } from '../../data/evidence';
import { DIFFICULTIES } from '../../data/gear';
import type { HuntPace } from '../../data/ghosts';
import { useAuth } from '../../lib/auth';
import { cycleMark } from '../../lib/filter';
import { supabase, type Room, type RoomEvent } from '../../lib/supabase';
import { colors, fonts } from '../../lib/theme';
import { elapsed } from '../../lib/timers';

type Member = { user_id: string; username: string };

const PACE_TEXT: Record<string, string> = { early: 'says it hunts a lot', normal: 'says it hunts normally', late: 'says it hardly hunts', '': 'cleared the hunt pace' };

function describe(e: RoomEvent) {
  switch (e.kind) {
    case 'mark': {
      const [ev, mark] = e.detail.split(':');
      const name = EVIDENCE_BY_ID[ev as EvidenceId]?.name ?? ev;
      return mark === 'found' ? `found ${name}` : mark === 'ruled' ? `ruled out ${name}` : `cleared ${name}`;
    }
    case 'hunt': return e.detail === 'undo' ? 'removed a hunt' : 'logged a hunt';
    case 'smudge': return e.detail === 'stop' ? 'stopped the smudge timer' : e.detail === 'clear' ? 'cleared the smudge timer' : 'lit incense (timer started)';
    case 'difficulty': return `set difficulty to ${DIFFICULTIES.find((d) => d.id === e.detail)?.name ?? e.detail}`;
    case 'pace': return PACE_TEXT[e.detail] ?? 'changed the hunt pace';
    case 'reset': return 'started a new contract';
    default: return e.detail;
  }
}

function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export default function RoomScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { session } = useAuth();
  const me = session?.user.id;
  const [room, setRoom] = useState<Room | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [events, setEvents] = useState<RoomEvent[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'missing' | 'error'>('loading');
  const [now, setNow] = useState(() => Date.now());
  const roomId = useRef<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const loadMembers = useCallback(async (id: string) => {
    const { data } = await supabase!.from('room_members').select('user_id, profiles(username)').eq('room_id', id);
    setMembers(((data as any[]) ?? []).map((m) => ({ user_id: m.user_id, username: m.profiles?.username ?? 'Hunter' })));
  }, []);

  const loadAll = useCallback(async () => {
    if (!supabase || !code) return;
    const { data, error } = await supabase.from('rooms').select('*').eq('code', code.toUpperCase()).maybeSingle();
    // A network error isn't a missing room: keep what we have and try again on the next poll.
    if (error) return setState((st) => (st === 'ok' ? st : 'error'));
    if (!data) return setState('missing');
    setRoom(data as Room);
    roomId.current = data.id;
    setState('ok');
    await loadMembers(data.id);
    const ev = await supabase.from('room_events').select('id, user_id, kind, detail, created_at').eq('room_id', data.id).order('created_at', { ascending: false }).limit(25);
    setEvents((ev.data as RoomEvent[]) ?? []);
  }, [code, loadMembers]);

  useEffect(() => {
    // loadAll only sets state after its network request comes back.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, [loadAll]);

  // Live updates, with a slow poll as a safety net.
  useEffect(() => {
    if (!supabase || !room?.id) return;
    const id = room.id;
    const channel = supabase
      .channel(`room-${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${id}` }, (p) => setRoom(p.new as Room))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_events', filter: `room_id=eq.${id}` }, (p) =>
        setEvents((prev) => [p.new as RoomEvent, ...prev.filter((e) => e.id !== (p.new as RoomEvent).id)].slice(0, 25)),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_members', filter: `room_id=eq.${id}` }, () => loadMembers(id))
      .subscribe();
    const poll = setInterval(loadAll, 15000);
    return () => {
      clearInterval(poll);
      supabase!.removeChannel(channel);
    };
  }, [room?.id, loadAll, loadMembers]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  async function act(action: string, val?: string) {
    if (!room) return;
    const { error } = await supabase!.rpc('room_action', { r: room.id, action, val: val ?? null });
    if (error) loadAll();
  }

  if (state === 'loading') return <JournalPage title="Room"><Small>Opening room…</Small></JournalPage>;
  if (state === 'error' && !room) {
    return (
      <JournalPage title="Room">
        <OfflineNote always />
        <Body>Couldn’t reach this room. Check your connection and try again.</Body>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextButton label="Try again" onPress={() => { setState('loading'); loadAll(); }} />
          <TextButton label="Back to Squad" onPress={() => router.replace('/squad')} />
        </View>
      </JournalPage>
    );
  }
  if (state === 'missing' || !room) {
    return (
      <JournalPage title="Room">
        <Body>This room doesn’t exist, has ended, or you haven’t joined it.</Body>
        <TextButton label="Back to Squad" onPress={() => router.replace('/squad')} />
      </JournalPage>
    );
  }

  const shown = DIFFICULTIES.find((d) => d.id === room.difficulty_id)?.evidenceShown ?? 3;
  const name = (uid: string) => (uid === me ? 'You' : members.find((m) => m.user_id === uid)?.username ?? 'Hunter');
  const smudgeRunning = !!room.smudge_started_at && !room.smudge_stopped_at;
  const smudgeSecs = elapsed(
    room.smudge_started_at ? new Date(room.smudge_started_at).getTime() : null,
    room.smudge_stopped_at ? new Date(room.smudge_stopped_at).getTime() : null,
    now,
  );
  const lastHunt = events.find((e) => e.kind === 'hunt' && e.detail !== 'undo');
  const lastHuntSecs = lastHunt && room.hunts > 0 ? elapsed(new Date(lastHunt.created_at).getTime(), null, now) : null;
  const closed = !!room.closed_at;

  function toggle(id: EvidenceId) {
    const next = cycleMark(room!.marks[id]);
    const marks = { ...room!.marks };
    if (next === 'none') delete marks[id];
    else marks[id] = next;
    setRoom({ ...room!, marks }); // feels instant; the live update confirms it
    act('mark', `${id}:${next}`);
  }

  return (
    <JournalPage title={`Room ${room.code}`} right={<TextButton label="Copy code" onPress={() => Clipboard.setStringAsync(room.code)} />}>
      <TextButton label="← Squad" onPress={() => router.replace('/squad')} />
      <OfflineNote />
      {closed ? (
        <Card tone="warn"><Text style={s.warn}>The host ended this room. It’s read-only now.</Text></Card>
      ) : null}

      <View style={s.members} accessibilityLabel="Hunters in this room">
        {members.map((m) => (
          <View key={m.user_id} style={[s.member, m.user_id === room.host_id && s.host]}>
            <Text style={s.memberText}>{name(m.user_id)}{m.user_id === room.host_id ? ' ★' : ''}</Text>
          </View>
        ))}
      </View>

      <EvidenceBoard
        tools={
          <HuntTools
            hunts={room.hunts}
            sinceHunt={lastHuntSecs !== null && lastHuntSecs < 600 ? lastHuntSecs : null}
            smudgeSecs={smudgeSecs}
            smudgeRunning={smudgeRunning}
            onHunt={() => act('hunt')}
            onUnhunt={() => act('unhunt', 'undo')}
            onSmudgeStart={() => act('smudge')}
            onSmudgeStop={() => act('smudge_stop')}
            onSmudgeClear={() => act('smudge_clear')}
            disabled={closed}
          />
        }
        marks={room.marks}
        shown={shown}
        difficultyId={room.difficulty_id}
        pace={room.pace as HuntPace | null}
        onToggle={closed ? () => {} : toggle}
        onDifficulty={(d) => !closed && act('difficulty', d)}
        onPace={(p) => !closed && act('pace', p ?? '')}
        answers={answers}
        onAnswer={(q, o) =>
          setAnswers((a) => {
            const next = { ...a };
            if (o === null) delete next[q];
            else next[q] = o;
            return next;
          })
        }
      />

      <H2>Activity</H2>
      {events.length === 0 ? <Small>Nothing yet.</Small> : null}
      {events.map((e) => (
        <Text key={e.id} style={s.event}>
          <Text style={{ fontFamily: fonts.bodyBold }}>{name(e.user_id)}</Text> {describe(e)} · <Text style={{ color: colors.inkSoft }}>{ago(e.created_at, now)}</Text>
        </Text>
      ))}

      <View style={{ gap: 8, marginTop: 10 }}>
        {room.host_id === me && !closed ? (
          <>
            <InkButton label="New contract (clear the board)" outline onPress={() => act('reset')} />
            <InkButton
              label="End room"
              outline
              onPress={async () => {
                await supabase!.from('rooms').update({ closed_at: new Date().toISOString() }).eq('id', room.id);
                router.replace('/squad');
              }}
            />
          </>
        ) : (
          <InkButton
            label="Leave room"
            outline
            onPress={async () => {
              await supabase!.from('room_members').delete().eq('room_id', room.id).eq('user_id', me!);
              router.replace('/squad');
            }}
          />
        )}
      </View>
    </JournalPage>
  );
}

const s = StyleSheet.create({
  warn: { fontFamily: fonts.body, fontSize: 14, color: colors.redInk },
  members: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  member: { paddingHorizontal: 12, minHeight: 36, justifyContent: 'center', borderRadius: 18, borderWidth: 1.5, borderColor: colors.ink },
  host: { borderColor: colors.pencilRed },
  memberText: { fontFamily: fonts.hand, fontSize: 16, color: colors.ink },
  event: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.ink },
});

export { ErrorBoundary } from '../../components/ErrorPage';
