-- Phasmo Journal: accounts, friend codes and live Squad rooms.
-- Run this once in the Supabase SQL editor (or with `supabase db push`).

-- ---------------------------------------------------------------- helpers

create or replace function public.random_code(len int)
returns text language sql volatile as $$
  -- No 0/O/1/I/L so codes are easy to read out loud.
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, len);
$$;

-- ---------------------------------------------------------------- tables

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (char_length(username) between 2 and 24),
  friend_code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.friendships (
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references public.profiles (id) on delete cascade,
  difficulty_id text not null default 'professional',
  marks jsonb not null default '{}'::jsonb,
  pace text check (pace in ('early', 'normal', 'late')),
  hunts int not null default 0 check (hunts >= 0),
  smudge_started_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.room_members (
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.room_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('mark', 'hunt', 'smudge', 'difficulty', 'pace', 'join', 'note', 'reset')),
  detail text not null default '' check (char_length(detail) <= 200),
  created_at timestamptz not null default now()
);

create index if not exists room_events_room_idx on public.room_events (room_id, created_at desc);
create index if not exists room_members_user_idx on public.room_members (user_id);

-- ---------------------------------------------------------------- new users get a profile + friend code

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  code text;
  name text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), 'Hunter' || substr(new.id::text, 1, 4));
begin
  loop
    code := 'PJ-' || public.random_code(6);
    exit when not exists (select 1 from public.profiles where friend_code = code);
  end loop;
  insert into public.profiles (id, username, friend_code) values (new.id, left(name, 24), code);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- membership check (avoids recursive policies)

create or replace function public.is_room_member(r uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.room_members where room_id = r and user_id = auth.uid());
$$;

-- ---------------------------------------------------------------- friends

create or replace function public.send_friend_request(code text)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  them uuid;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select id into them from public.profiles where friend_code = upper(trim(code));
  if them is null then return 'not_found'; end if;
  if them = me then return 'self'; end if;

  -- They already asked me: accept it.
  update public.friendships set status = 'accepted'
    where requester_id = them and addressee_id = me and status = 'pending';
  if found then return 'accepted'; end if;

  if exists (select 1 from public.friendships
             where (requester_id = me and addressee_id = them) or (requester_id = them and addressee_id = me)) then
    return 'exists';
  end if;

  insert into public.friendships (requester_id, addressee_id) values (me, them);
  return 'sent';
end;
$$;

create or replace function public.respond_friend_request(requester uuid, accept boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if accept then
    update public.friendships set status = 'accepted'
      where requester_id = requester and addressee_id = auth.uid() and status = 'pending';
  else
    delete from public.friendships
      where requester_id = requester and addressee_id = auth.uid() and status = 'pending';
  end if;
end;
$$;

-- Friends, requests, and the open room each friend is in (if any).
create or replace function public.friends_overview()
returns table (friend_id uuid, username text, friend_code text, status text, incoming boolean, room_code text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.friend_code, f.status, (f.addressee_id = auth.uid()) as incoming,
    case when f.status = 'accepted' then (
      select r.code from public.room_members m join public.rooms r on r.id = m.room_id
      where m.user_id = p.id and r.closed_at is null and r.updated_at > now() - interval '6 hours'
      order by r.updated_at desc limit 1
    ) end
  from public.friendships f
  join public.profiles p on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where auth.uid() in (f.requester_id, f.addressee_id)
  order by f.status desc, p.username;
$$;

-- ---------------------------------------------------------------- rooms

create or replace function public.create_room(difficulty text default 'professional')
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  new_code text;
  rid uuid;
begin
  if me is null then raise exception 'Sign in first'; end if;
  loop
    new_code := public.random_code(5);
    exit when not exists (select 1 from public.rooms where code = new_code);
  end loop;
  insert into public.rooms (code, host_id, difficulty_id) values (new_code, me, difficulty) returning id into rid;
  insert into public.room_members (room_id, user_id) values (rid, me);
  insert into public.room_events (room_id, user_id, kind, detail) values (rid, me, 'join', 'created the room');
  return new_code;
end;
$$;

create or replace function public.join_room(room_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  rid uuid;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select id into rid from public.rooms where code = upper(trim(room_code)) and closed_at is null;
  if rid is null then return null; end if;
  insert into public.room_members (room_id, user_id) values (rid, me) on conflict do nothing;
  if found then
    insert into public.room_events (room_id, user_id, kind, detail) values (rid, me, 'join', 'joined');
  end if;
  return rid;
end;
$$;

create or replace function public.touch_room()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  -- Only the host can close the room; nobody can move it to another host.
  if new.host_id <> old.host_id or new.code <> old.code or new.created_at <> old.created_at then
    raise exception 'Room host, code and start time cannot change';
  end if;
  if new.closed_at is distinct from old.closed_at and old.host_id <> auth.uid() then
    raise exception 'Only the host can end the room';
  end if;
  return new;
end;
$$;

drop trigger if exists rooms_touch on public.rooms;
create trigger rooms_touch before update on public.rooms
  for each row execute function public.touch_room();

-- One entry point for live room changes, so two people ticking evidence at the
-- same moment never overwrite each other.
create or replace function public.room_action(r uuid, action text, val text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  ev text;
  mk text;
begin
  if not public.is_room_member(r) then raise exception 'Not in this room'; end if;
  if exists (select 1 from public.rooms where id = r and closed_at is not null) then
    raise exception 'This room has ended';
  end if;

  if action = 'mark' then
    ev := split_part(val, ':', 1);
    mk := split_part(val, ':', 2);
    if ev not in ('emf', 'dots', 'uv', 'freezing', 'orbs', 'writing', 'spiritbox') or mk not in ('none', 'found', 'ruled') then
      raise exception 'Bad evidence mark';
    end if;
    update public.rooms
      set marks = case when mk = 'none' then marks - ev else jsonb_set(marks, array[ev], to_jsonb(mk)) end
      where id = r;
  elsif action = 'hunt' then
    update public.rooms set hunts = hunts + 1 where id = r;
  elsif action = 'unhunt' then
    update public.rooms set hunts = greatest(hunts - 1, 0) where id = r;
  elsif action = 'smudge' then
    update public.rooms set smudge_started_at = now() where id = r;
  elsif action = 'difficulty' then
    if val not in ('amateur', 'intermediate', 'professional', 'nightmare', 'insanity', 'zero') then raise exception 'Bad difficulty'; end if;
    update public.rooms set difficulty_id = val where id = r;
  elsif action = 'pace' then
    if coalesce(val, '') not in ('', 'early', 'normal', 'late') then raise exception 'Bad pace'; end if;
    update public.rooms set pace = nullif(val, '') where id = r;
  elsif action = 'reset' then
    update public.rooms set marks = '{}'::jsonb, hunts = 0, pace = null, smudge_started_at = null where id = r;
  else
    raise exception 'Unknown action';
  end if;

  insert into public.room_events (room_id, user_id, kind, detail)
  values (r, auth.uid(), case when action = 'unhunt' then 'hunt' else action end, coalesce(left(val, 200), ''));
end;
$$;

-- Apple requires in-app account deletion. Deleting the sign-in removes the
-- profile, friendships, rooms you host, memberships and activity (cascades).
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign in first'; end if;
  delete from auth.users where id = me;
end;
$$;

-- ---------------------------------------------------------------- row level security

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_events enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "edit own profile" on public.profiles;
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "see own friendships" on public.friendships;
create policy "see own friendships" on public.friendships for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));
drop policy if exists "remove own friendships" on public.friendships;
create policy "remove own friendships" on public.friendships for delete to authenticated
  using (auth.uid() in (requester_id, addressee_id));

drop policy if exists "members see room" on public.rooms;
create policy "members see room" on public.rooms for select to authenticated using (public.is_room_member(id));
-- Everyday changes go through room_action(); direct updates are only for the host ending the room.
drop policy if exists "members update room" on public.rooms;
drop policy if exists "host updates room" on public.rooms;
create policy "host updates room" on public.rooms for update to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid());

drop policy if exists "members see members" on public.room_members;
create policy "members see members" on public.room_members for select to authenticated
  using (public.is_room_member(room_id));
drop policy if exists "leave room" on public.room_members;
create policy "leave room" on public.room_members for delete to authenticated using (user_id = auth.uid());

drop policy if exists "members see events" on public.room_events;
create policy "members see events" on public.room_events for select to authenticated
  using (public.is_room_member(room_id));
drop policy if exists "members add events" on public.room_events;
create policy "members add events" on public.room_events for insert to authenticated
  with check (user_id = auth.uid() and public.is_room_member(room_id));

-- Functions are the only way to add friends, create or join rooms.
revoke all on function public.send_friend_request(text) from public, anon;
revoke all on function public.respond_friend_request(uuid, boolean) from public, anon;
revoke all on function public.friends_overview() from public, anon;
revoke all on function public.create_room(text) from public, anon;
revoke all on function public.join_room(text) from public, anon;
revoke all on function public.room_action(uuid, text, text) from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.send_friend_request(text) to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.friends_overview() to authenticated;
grant execute on function public.create_room(text) to authenticated;
grant execute on function public.join_room(text) to authenticated;
grant execute on function public.room_action(uuid, text, text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- Table access for signed-in players, spelled out so it works on projects that
-- don't grant new tables to the API automatically. RLS above still decides rows;
-- column lists stop anyone editing their friend code or a room's state directly.
revoke all on public.profiles, public.friendships, public.rooms, public.room_members, public.room_events from anon;
grant usage on schema public to authenticated;
grant select on public.profiles, public.friendships, public.rooms, public.room_members, public.room_events to authenticated;
grant update (username) on public.profiles to authenticated;
grant update (closed_at) on public.rooms to authenticated;
grant delete on public.friendships, public.room_members to authenticated;
revoke all on function public.is_room_member(uuid) from public, anon;
grant execute on function public.is_room_member(uuid) to authenticated;

-- ---------------------------------------------------------------- live updates

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.rooms, public.room_events, public.room_members;
    exception when duplicate_object then null;
    end;
  end if;
end;
$$;
