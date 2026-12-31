-- migrate:up

alter table pick.songs
  add column cover_url text
  check (cover_url like 'https://coverartarchive.org/%');

-- migrate:down

-- Safe to undo, as covers can be found again
alter table pick.songs drop column cover_url;
