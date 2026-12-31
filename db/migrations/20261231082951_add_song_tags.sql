-- migrate:up

alter table pick.songs
  add column tags text[] not null default '{}'
  check (tags <@ array['strumming', 'barre_chords', 'fingerpicking', 'riffs']);

-- migrate:down

-- Left empty on purpose: undoing this would lose every song's tags
