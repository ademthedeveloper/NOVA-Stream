-- ============================================================================
-- NOVA Stream — Supabase schema for synced watchlists
-- Run this in your Supabase project: SQL Editor → New query → paste → Run.
-- ============================================================================

-- One row per saved item per user. `item` holds the full watchlist entry as
-- JSON so the client never has to fan it back out into columns.
create table if not exists public.watchlists (
  id         bigint generated always as identity primary key,
  user_id    uuid        not null references auth.users (id) on delete cascade,
  item_id    integer     not null,
  item       jsonb       not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_id)
);

-- Speed up per-user lookups.
create index if not exists watchlists_user_id_idx on public.watchlists (user_id);

-- Row Level Security: a user can only ever read / write their own rows.
alter table public.watchlists enable row level security;

drop policy if exists "watchlists_owner_all" on public.watchlists;
create policy "watchlists_owner_all" on public.watchlists
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enable realtime so watchlists sync live across devices.
alter publication supabase_realtime add table public.watchlists;
