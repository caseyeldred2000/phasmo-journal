// Runs the Squad migration against an in-memory Postgres (PGlite) with a
// stand-in for Supabase's auth schema, then checks the security rules.
// Run: node supabase/tests/squad.test.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new PGlite();
const A = '00000000-0000-0000-0000-00000000000a';
const B = '00000000-0000-0000-0000-00000000000b';
const C = '00000000-0000-0000-0000-00000000000c';

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to authenticated, anon;
  grant execute on function auth.uid() to authenticated, anon;
  create publication supabase_realtime;
`);
await db.exec(readFileSync(new URL('../migrations/0001_squad.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../migrations/0002_smudge_stop.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../migrations/0003_news_and_cleanup.sql', import.meta.url), 'utf8'));
// Supabase grants everything on public tables to the API roles by default.
await db.exec(`
  grant usage on schema public to authenticated, anon;
  grant select, insert, update, delete on all tables in schema public to authenticated, anon;
`);
// Running it twice must be safe.
await db.exec(readFileSync(new URL('../migrations/0001_squad.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../migrations/0002_smudge_stop.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../migrations/0003_news_and_cleanup.sql', import.meta.url), 'utf8'));

await db.exec(`insert into auth.users (id, raw_user_meta_data) values
  ('${A}', '{"username":"Casey"}'), ('${B}', '{"username":"SaltLord"}'), ('${C}', '{}')`);

async function as(user, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${user}', false); set role authenticated;`);
  try {
    return (await db.query(sql, params)).rows;
  } finally {
    await db.exec('reset role;');
  }
}

let passed = 0;
async function check(name, fn) {
  await fn();
  passed++;
  console.log('  ✓', name);
}

const profiles = (await db.query('select * from public.profiles order by username')).rows;
const code = Object.fromEntries(profiles.map((p) => [p.id, p.friend_code]));

await check('new users get a profile with a PJ- friend code', async () => {
  assert.equal(profiles.length, 3);
  for (const p of profiles) assert.match(p.friend_code, /^PJ-[A-Z2-9]{6}$/);
  assert.ok(profiles.find((p) => p.id === C).username.startsWith('Hunter'));
});

await check('friend request by code, then accepted from the other side', async () => {
  assert.equal((await as(A, 'select public.send_friend_request($1) r', [code[B].toLowerCase()]))[0].r, 'sent');
  assert.equal((await as(A, 'select public.send_friend_request($1) r', [code[B]]))[0].r, 'exists');
  const inbox = await as(B, 'select * from public.friends_overview()');
  assert.equal(inbox.length, 1);
  assert.equal(inbox[0].incoming, true);
  assert.equal(inbox[0].status, 'pending');
  assert.equal((await as(B, 'select public.send_friend_request($1) r', [code[A]]))[0].r, 'accepted');
});

await check('bad and self codes', async () => {
  assert.equal((await as(A, `select public.send_friend_request('PJ-ZZZZZZ') r`))[0].r, 'not_found');
  assert.equal((await as(A, 'select public.send_friend_request($1) r', [code[A]]))[0].r, 'self');
});

await check('strangers cannot see other people’s friendships', async () => {
  assert.equal((await as(C, 'select * from public.friendships')).length, 0);
});

let roomCode;
await check('create a room, a friend joins with the code', async () => {
  roomCode = (await as(A, `select public.create_room('nightmare') c`))[0].c;
  assert.match(roomCode, /^[A-Z2-9]{5}$/);
  const rid = (await as(B, 'select public.join_room($1) id', [roomCode.toLowerCase()]))[0].id;
  assert.ok(rid);
  assert.equal((await as(B, 'select * from public.room_members')).length, 2);
});

await check('friends overview shows which room a friend is in', async () => {
  const rows = await as(B, 'select * from public.friends_overview()');
  assert.equal(rows[0].room_code, roomCode);
});

await check('members update shared evidence and log activity', async () => {
  const id = (await as(B, 'select id from public.rooms where code = $1', [roomCode]))[0].id;
  await as(B, `select public.room_action($1, 'mark', 'freezing:found')`, [id]);
  await as(B, `select public.room_action($1, 'hunt')`, [id]);
  await as(B, `update public.rooms set hunts = 50 where code = $1`, [roomCode]); // not host: ignored
  const room = (await as(A, 'select * from public.rooms where code = $1', [roomCode]))[0];
  assert.equal(room.marks.freezing, 'found');
  assert.equal(room.hunts, 1);
  await as(B, `insert into public.room_events (room_id, user_id, kind, detail) values ($1, $2, 'mark', 'Freezing found')`, [room.id, B]);
  assert.equal((await as(A, 'select * from public.room_events where room_id = $1', [room.id])).length, 5);
});

await check('non-members cannot see or change the room', async () => {
  assert.equal((await as(C, 'select * from public.rooms')).length, 0);
  await as(C, `update public.rooms set hunts = 99 where code = $1`, [roomCode]);
  const room = (await db.query('select hunts from public.rooms where code = $1', [roomCode])).rows[0];
  assert.equal(room.hunts, 1);
  const room2 = (await db.query('select id from public.rooms where code = $1', [roomCode])).rows[0];
  await assert.rejects(as(C, `insert into public.room_events (room_id, user_id, kind) values ($1, $2, 'note')`, [room2.id, C]));
});

await check('room_action: marks merge instead of overwriting', async () => {
  const rid = (await db.query('select id from public.rooms where code = $1', [roomCode])).rows[0].id;
  await as(A, `select public.room_action($1, 'mark', 'spiritbox:found')`, [rid]);
  await as(B, `select public.room_action($1, 'mark', 'uv:ruled')`, [rid]);
  await as(A, `select public.room_action($1, 'hunt')`, [rid]);
  await as(A, `select public.room_action($1, 'difficulty', 'nightmare')`, [rid]);
  let room = (await db.query('select * from public.rooms where id = $1', [rid])).rows[0];
  assert.deepEqual(room.marks, { freezing: 'found', spiritbox: 'found', uv: 'ruled' });
  assert.equal(room.hunts, 2);
  await as(B, `select public.room_action($1, 'mark', 'uv:none')`, [rid]);
  room = (await db.query('select * from public.rooms where id = $1', [rid])).rows[0];
  assert.equal(room.marks.uv, undefined);
  await assert.rejects(as(A, `select public.room_action($1, 'mark', 'emf:maybe')`, [rid]));
  await assert.rejects(as(C, `select public.room_action($1, 'hunt')`, [rid]));
});

await check('smudge timer starts, stops, stops itself on a hunt, and clears', async () => {
  const rid = (await db.query('select id from public.rooms where code = $1', [roomCode])).rows[0].id;
  const get = async () => (await db.query('select smudge_started_at s, smudge_stopped_at t from public.rooms where id = $1', [rid])).rows[0];
  await as(A, `select public.room_action($1, 'smudge')`, [rid]);
  let r = await get();
  assert.ok(r.s && !r.t);
  await as(B, `select public.room_action($1, 'smudge_stop')`, [rid]);
  r = await get();
  assert.ok(r.s && r.t);
  await as(A, `select public.room_action($1, 'smudge')`, [rid]);
  r = await get();
  assert.ok(r.s && !r.t, 'lighting again restarts it');
  await as(B, `select public.room_action($1, 'hunt')`, [rid]);
  r = await get();
  assert.ok(r.t, 'a hunt stops the running timer');
  await as(A, `select public.room_action($1, 'smudge_clear')`, [rid]);
  r = await get();
  assert.ok(!r.s && !r.t);
  const kinds = (await db.query(`select detail from public.room_events where room_id = $1 and kind = 'smudge' order by id`, [rid])).rows.map((x) => x.detail);
  assert.deepEqual(kinds, ['', 'stop', '', 'clear']);
});

await check('members cannot change the room code or host', async () => {
  await as(B, `update public.rooms set code = 'AAAAA' where code = $1`, [roomCode]);
  assert.equal((await db.query('select count(*)::int n from public.rooms where code = $1', [roomCode])).rows[0].n, 1);
  await assert.rejects(as(A, `update public.rooms set code = 'AAAAA' where code = $1`, [roomCode]));
  await assert.rejects(as(A, `update public.rooms set host_id = $2 where code = $1`, [roomCode, B]));
});

await check('only the host can end the room', async () => {
  await as(B, 'update public.rooms set closed_at = now() where code = $1', [roomCode]);
  assert.equal((await db.query('select closed_at from public.rooms where code = $1', [roomCode])).rows[0].closed_at, null);
  await as(A, 'update public.rooms set closed_at = now() where code = $1', [roomCode]);
  assert.equal((await as(C, 'select public.join_room($1) id', [roomCode]))[0].id, null);
});

await check('deleting your account removes everything that is yours', async () => {
  await as(B, 'select public.delete_my_account()');
  assert.equal((await db.query('select count(*)::int n from auth.users where id = $1', [B])).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int n from public.profiles where id = $1', [B])).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int n from public.friendships where $1 in (requester_id, addressee_id)', [B])).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int n from public.room_members where user_id = $1', [B])).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int n from public.room_events where user_id = $1', [B])).rows[0].n, 0);
  // Other people are untouched.
  assert.equal((await db.query('select count(*)::int n from public.profiles')).rows[0].n, 2);
});

await check('signed-out users cannot call the functions', async () => {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); set role anon;`);
  await assert.rejects(db.query(`select public.create_room()`));
  await assert.rejects(db.query(`select public.delete_my_account()`));
  await db.exec('reset role;');
});

await check('only published news can be read, and nobody can post from the app', async () => {
  await db.exec(`insert into public.news (title, body, published) values ('Patch notes', 'v0.21 is in.', true), ('Draft', 'secret', false)`);
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); set role anon;`);
  const seen = (await db.query('select title from public.news')).rows.map((r) => r.title);
  await assert.rejects(db.query(`insert into public.news (title, body, published) values ('x', 'y', true)`));
  await db.exec('reset role;');
  assert.deepEqual(seen, ['Patch notes']);
  assert.deepEqual((await as(A, 'select title from public.news')).map((r) => r.title), ['Patch notes']);
  await assert.rejects(as(A, `insert into public.news (title, body, published) values ('x', 'y', true)`));
  await assert.rejects(as(A, `update public.news set published = true`));
});

await check('idle rooms close after 12 hours and are deleted a week later', async () => {
  const rid = (await as(A, `select public.create_room('nightmare') code`))[0].code;
  const id = (await db.query('select id from public.rooms where code = $1', [rid])).rows[0].id;
  await db.exec('alter table public.rooms disable trigger rooms_touch');
  await db.query(`update public.rooms set updated_at = now() - interval '13 hours' where id = $1`, [id]);
  await db.exec('alter table public.rooms enable trigger rooms_touch');
  await db.query('select public.cleanup_rooms()');
  assert.notEqual((await db.query('select closed_at from public.rooms where id = $1', [id])).rows[0].closed_at, null);
  await db.exec('alter table public.rooms disable trigger rooms_touch');
  await db.query(`update public.rooms set closed_at = now() - interval '8 days' where id = $1`, [id]);
  await db.exec('alter table public.rooms enable trigger rooms_touch');
  await db.query('select public.cleanup_rooms()');
  assert.equal((await db.query('select count(*)::int n from public.rooms where id = $1', [id])).rows[0].n, 0);
  await assert.rejects(as(A, 'select public.cleanup_rooms()'));
});

console.log(`\n${passed} checks passed`);
