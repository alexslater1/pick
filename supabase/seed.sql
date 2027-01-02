-- Made-up songs for trying the app on this computer. It's one block because
-- `supabase db query` runs one statement at a time.
do $$
begin

insert into pick.songs
  (user_id, title, artist, tuning_id, capo, link, stage, want_to_learn, tags,
   created_at)
select
  (select user_id from accounts.profiles where username = 'alex'),
  song.title, song.artist, tunings.id, song.capo, song.link, song.stage,
  song.want_to_learn, song.tags::text[],
  now() - song.days_ago * interval '1 day'
from (values
  ('Paper Boats', 'The Tin Harbour', 'Standard', 2, 'https://www.youtube.com/watch?v=abc123DEF45', 'not_started', true, '{strumming,barre_chords}', 1),
  ('Lanterns', 'Mara Quill', 'Drop D', null, 'https://www.youtube.com/watch?v=lan123TERN5', 'learning', true, '{fingerpicking}', 3),
  ('Slow Train to Whitby', null, 'Open G', null, 'https://www.youtube.com/watch?v=slo123TRAIN', 'not_started', false, '{fingerpicking}', 4),
  ('Copper Wire', 'Static Orchard', 'Drop D', 3, 'https://www.tiktok.com/@staticorchard/video/1234567890', 'not_started', true, '{riffs}', 6),
  ('Half the Moon', 'Mara Quill', 'Half step down', null, 'https://www.youtube.com/watch?v=hal123MOON5', 'can_play', false, '{barre_chords}', 9),
  ('Kitchen Radio', 'The Tin Harbour', 'Standard', null, 'https://www.youtube.com/watch?v=kit123RADIO', 'can_play', true, '{strumming}', 12),
  ('Something My Uncle Used to Play', null, null, null, null, 'not_started', false, '{}', 15),
  ('A Very Long Song Title That Goes On Past the Edge of a Phone Screen', 'Benedict Farrow and the Northern Lights Ensemble', 'Whole step down', 5, 'https://www.youtube.com/watch?v=ver123YLONG', 'learning', false, '{strumming,fingerpicking}', 20),
  ('Saltwater', 'Ines Calder', 'DADGAD', null, 'https://www.youtube.com/watch?v=sal123WATER', 'learning', false, '{fingerpicking}', 24),
  ('Gravel', 'Static Orchard', 'Drop D', null, null, 'can_play', false, '{riffs,barre_chords}', 30)
) as song (title, artist, tuning, capo, link, stage, want_to_learn, tags, days_ago)
left join pick.tunings on tunings.name = song.tuning
-- so running this twice doesn't add everything twice
where not exists (select from pick.songs);

update pick.songs set notes = 'Thumb keeps the bass going on the D string.
Ring finger stays on fret 3 throughout.

Verse
e|------------------|------------------|
B|-------3-----3----|-------3----h5----|
G|----2-----2-------|----2-----2-------|
D|-0----------------|------------------|
A|------------------|-0----------------|
D|------------------|------------------|'
where title = 'Lanterns' and notes is null;

end
$$;
