-- migrate:up

create schema if not exists pick;

create table pick.tunings (
  id bigint generated always as identity primary key,
  name text not null check (name ~ '\S'),
  notes text not null check (notes ~ '\S')
);

-- "Drop D" and "drop d" are the same tuning
create unique index tunings_name_key on pick.tunings (lower(name));

create table pick.songs (
  id bigint generated always as identity primary key,
  title text not null check (title ~ '\S'),
  artist text,
  tuning_id bigint references pick.tunings (id),
  capo smallint check (capo between 1 and 12),
  link text check (link ~* '^https?://\S'),
  stage text not null default 'not_started'
    check (stage in ('not_started', 'learning', 'can_play')),
  want_to_learn boolean not null default false,
  created_at timestamptz not null default now()
);

alter table pick.tunings enable row level security;
alter table pick.songs enable row level security;

grant usage on schema pick to anon, authenticated;
grant select on pick.tunings, pick.songs to anon, authenticated;
grant insert, update, delete on pick.tunings, pick.songs to authenticated;

create policy "Anyone can read tunings" on pick.tunings
  for select to anon, authenticated using (true);
create policy "Anyone can read songs" on pick.songs
  for select to anon, authenticated using (true);

-- Other apps share these accounts, so being logged in isn't enough. Users can
-- change their user_metadata but not their app_metadata, where the mark is.
create policy "The owner can change tunings" on pick.tunings
  for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' -> 'owner' = 'true'::jsonb);
create policy "The owner can change songs" on pick.songs
  for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' -> 'owner' = 'true'::jsonb);

insert into pick.tunings (name, notes) values
  ('Standard', 'E A D G B E'),
  ('Drop D', 'D A D G B E'),
  ('Half step down', 'Eb Ab Db Gb Bb Eb'),
  ('Whole step down', 'D G C F A D'),
  ('Drop C', 'C G C F A D'),
  ('Drop C#', 'C# G# C# F# A# D#'),
  ('Open G', 'D G D G B D'),
  ('Open D', 'D A D F# A D'),
  ('Open C', 'C G C G C E'),
  ('Open E', 'E B E G# B E'),
  ('DADGAD', 'D A D G A D');

-- migrate:down

-- Left empty on purpose: undoing this would delete every song
