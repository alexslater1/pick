-- migrate:up

-- Shared with the other apps, as one account works in all of them. Email
-- addresses stay in auth.users, which the API doesn't offer.
create schema if not exists accounts;

-- user_id has no foreign key, here or below, because backups don't include
-- logins and one would stop a backup being restored to a new project.
create table accounts.profiles (
  user_id uuid primary key,
  username text not null unique check (username ~ '^[a-z0-9_-]{3,20}$'),
  name text not null check (name ~ '\S' and length(name) <= 40)
);

alter table accounts.profiles enable row level security;
grant usage on schema accounts to anon, authenticated;
grant select on accounts.profiles to anon, authenticated;
create policy "Anyone can read profiles" on accounts.profiles
  for select to anon, authenticated using (true);

-- Made with the account, so there's never one without a name. An account with
-- a missing, taken or badly formed username is refused.
create function accounts.add_profile() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
    begin
      insert into accounts.profiles (user_id, username, name) values (
        new.id,
        new.raw_user_meta_data ->> 'username',
        new.raw_user_meta_data ->> 'name'
      );
      return new;
    end
  $$;
revoke execute on function accounts.add_profile from public;

create trigger add_profile after insert on auth.users
  for each row execute function accounts.add_profile();

-- The one account there was before anyone could sign up
insert into accounts.profiles (user_id, username, name)
  select id, 'alex', 'Alex Slater' from auth.users
  where raw_app_meta_data -> 'owner' = 'true'::jsonb;

alter table pick.songs add column user_id uuid;
update pick.songs set user_id =
  (select user_id from accounts.profiles where username = 'alex');
alter table pick.songs
  alter column user_id set default auth.uid(),
  alter column user_id set not null;
create index songs_user_id_idx on pick.songs (user_id);

-- Empty for the tunings that come with the app
alter table pick.tunings add column user_id uuid;
update pick.tunings set user_id =
  (select user_id from accounts.profiles where username = 'alex')
  where name not in (
    'Standard', 'Drop D', 'Half step down', 'Whole step down', 'Drop C',
    'Drop C#', 'Open G', 'Open D', 'Open C', 'Open E', 'DADGAD'
  );
alter table pick.tunings alter column user_id set default auth.uid();

drop index pick.tunings_name_key;
create unique index tunings_name_key
  on pick.tunings (user_id, lower(name)) nulls not distinct;

drop policy "The owner can change songs" on pick.songs;
drop policy "The owner can change tunings" on pick.tunings;
create policy "People can change their own songs" on pick.songs
  for all to authenticated using (user_id = (select auth.uid()));
create policy "People can change their own tunings" on pick.tunings
  for all to authenticated using (user_id = (select auth.uid()));

-- migrate:down

-- Left empty on purpose: undoing this would mix everyone's songs together
