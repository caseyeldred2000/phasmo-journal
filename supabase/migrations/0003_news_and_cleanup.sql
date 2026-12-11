-- 1) News posts shown in the app (Learn and About tabs).
--    Write them in the Supabase dashboard: Table Editor → news → Insert row,
--    then tick "published". Nobody can write them from the app.
create table if not exists public.news (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  link text check (link is null or link ~ '^https://'),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.news enable row level security;

drop policy if exists "Anyone can read published news" on public.news;
create policy "Anyone can read published news" on public.news
  for select to anon, authenticated using (published);

revoke all on public.news from anon, authenticated;
grant select on public.news to anon, authenticated;

-- 2) Housekeeping for Squad rooms, run every hour by pg_cron (where available).
--    Rooms nobody has touched for 12 hours are closed; closed rooms and their
--    activity are deleted after 7 days; old activity lines are trimmed.
create or replace function public.cleanup_rooms()
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.rooms set closed_at = now()
    where closed_at is null and updated_at < now() - interval '12 hours';
  delete from public.rooms
    where closed_at is not null and closed_at < now() - interval '7 days';
  delete from public.room_events
    where created_at < now() - interval '7 days';
end;
$$;

revoke all on function public.cleanup_rooms() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    -- Same job name each time, so running this file again just updates it.
    perform cron.schedule('phasmo-room-cleanup', '23 * * * *', 'select public.cleanup_rooms()');
  end if;
end;
$$;
