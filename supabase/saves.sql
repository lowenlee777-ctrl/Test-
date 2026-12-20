-- saves: one row per player, holding their whole game save (used by lumina/js/cloudSave.js).
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null check (octet_length(data::text) < 65536),
  version    integer not null default 1,
  updated_at timestamptz not null default now()
);

-- Row Level Security: a signed-in player can only read and write their own row.
alter table public.saves enable row level security;

create policy "Players read their own save" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Players create their own save" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Players update their own save" on public.saves
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- People who are not signed in get nothing. Nobody can delete from the game.
revoke all on public.saves from anon, authenticated;
grant select, insert, update on public.saves to authenticated;
