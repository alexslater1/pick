-- migrate:up

alter table pick.songs add column notes text;

-- migrate:down

-- Left empty on purpose: undoing this would lose every song's notes
