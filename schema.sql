-- BIGTUNES Supabase schema draft

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  artist text not null,
  title text not null,
  genre text not null,
  bio text,
  audio_url text not null,
  instagram text,
  tiktok text,
  spotify text,
  emoji text default '🎵',
  created_at timestamptz default now()
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references public.tracks(id) on delete cascade,
  voter_key text not null,
  created_at timestamptz default now(),
  unique(track_id, voter_key)
);

create table if not exists public.artist_of_month (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references public.tracks(id) on delete set null,
  artist text not null,
  month text not null,
  selected_at timestamptz default now()
);

create view if not exists public.track_vote_counts as
select
  t.*,
  count(v.id)::int as votes
from public.tracks t
left join public.votes v on v.track_id = t.id
group by t.id;
