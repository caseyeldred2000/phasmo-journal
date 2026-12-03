-- Smudge timer can be stopped (by hand, or automatically when a hunt is logged)
-- so the squad sees exactly how long after the incense the ghost hunted.
alter table public.rooms add column if not exists smudge_stopped_at timestamptz;

create or replace function public.room_action(r uuid, action text, val text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  ev text;
  mk text;
  ev_kind text := action;
  ev_detail text := coalesce(left(val, 200), '');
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
    -- A hunt while the smudge timer runs stops it, so the time it hunted is kept.
    update public.rooms
      set hunts = hunts + 1,
          smudge_stopped_at = case when smudge_started_at is not null and smudge_stopped_at is null then now() else smudge_stopped_at end
      where id = r;
  elsif action = 'unhunt' then
    ev_kind := 'hunt';
    update public.rooms set hunts = greatest(hunts - 1, 0) where id = r;
  elsif action = 'smudge' then
    ev_detail := '';
    update public.rooms set smudge_started_at = now(), smudge_stopped_at = null where id = r;
  elsif action = 'smudge_stop' then
    ev_kind := 'smudge';
    ev_detail := 'stop';
    update public.rooms set smudge_stopped_at = now()
      where id = r and smudge_started_at is not null and smudge_stopped_at is null;
  elsif action = 'smudge_clear' then
    ev_kind := 'smudge';
    ev_detail := 'clear';
    update public.rooms set smudge_started_at = null, smudge_stopped_at = null where id = r;
  elsif action = 'difficulty' then
    if val not in ('amateur', 'intermediate', 'professional', 'nightmare', 'insanity', 'zero') then raise exception 'Bad difficulty'; end if;
    update public.rooms set difficulty_id = val where id = r;
  elsif action = 'pace' then
    if coalesce(val, '') not in ('', 'early', 'normal', 'late') then raise exception 'Bad pace'; end if;
    update public.rooms set pace = nullif(val, '') where id = r;
  elsif action = 'reset' then
    update public.rooms set marks = '{}'::jsonb, hunts = 0, pace = null, smudge_started_at = null, smudge_stopped_at = null where id = r;
  else
    raise exception 'Unknown action';
  end if;

  insert into public.room_events (room_id, user_id, kind, detail) values (r, auth.uid(), ev_kind, ev_detail);
end;
$$;

revoke all on function public.room_action(uuid, text, text) from public, anon;
grant execute on function public.room_action(uuid, text, text) to authenticated;
