-- MUN Hub database schema, reconstructed from the application code.
-- Run this first in the Supabase SQL editor, then db/seed.sql for sample data.
-- It never drops anything. Use it on a new project: tables that already exist are skipped, not changed.

begin;

-- ---------- Committees and countries ----------

create table if not exists public."Committee" (
  "committeeID" text primary key,
  name          text not null unique,
  fullname      text
);

create table if not exists public."Country" (
  "countryID" text primary key,
  name        text not null unique,
  flag        text not null
);

-- ---------- People ----------
-- Passwords are plain text because the current login page compares them directly.
-- Move login to the server and hash them before storing real people here.

create table if not exists public."Admin" (
  "adminID" text primary key,
  firstname text not null,
  lastname  text not null,
  password  text not null
);

create table if not exists public."Chair" (
  "chairID" text primary key,
  firstname text not null,
  lastname  text not null,
  password  text not null
);

create table if not exists public."Delegate" (
  "delegateID" text primary key,
  firstname    text not null,
  lastname     text not null,
  password     text not null,
  email        text unique,
  "resoPerms"  jsonb not null default
    '{"view:ownreso": false, "view:allreso": false, "update:ownreso": false, "update:reso": []}'::jsonb
);

-- One delegation per delegate and one committee per chair: login reads both with .single().
-- The foreign keys to Country and Committee are required by the join in the login page.
create table if not exists public."Delegation" (
  "delegateID"  text primary key references public."Delegate"  ("delegateID")  on delete cascade,
  "countryID"   text not null    references public."Country"   ("countryID"),
  "committeeID" text not null    references public."Committee" ("committeeID")
);

create table if not exists public."Committee-Chair" (
  "chairID"     text primary key references public."Chair"     ("chairID")     on delete cascade,
  "committeeID" text not null    references public."Committee" ("committeeID")
);

-- ---------- Speeches ----------
-- The app deletes only the Speech row, so links and tags must cascade.

create table if not exists public."Speech" (
  "speechID" text primary key,
  title      text not null,
  content    text not null,
  date       timestamptz not null default now()
);

create table if not exists public."Delegate-Speech" (
  "speechID"   text not null references public."Speech"   ("speechID")   on delete cascade,
  "delegateID" text not null references public."Delegate" ("delegateID") on delete cascade,
  primary key ("speechID", "delegateID")
);

create table if not exists public."Chair-Speech" (
  "speechID" text not null references public."Speech" ("speechID") on delete cascade,
  "chairID"  text not null references public."Chair"  ("chairID")  on delete cascade,
  primary key ("speechID", "chairID")
);

-- A tag is the ID of a country the speech is about.
create table if not exists public."Speech-Tags" (
  "speechID" text not null references public."Speech"  ("speechID")  on delete cascade,
  tag        text not null references public."Country" ("countryID") on delete cascade,
  primary key ("speechID", tag)
);

-- ---------- Resolutions ----------

create table if not exists public."Resos" (
  "resoID"      text primary key,
  "delegateID"  text not null references public."Delegate"  ("delegateID") on delete cascade,
  "committeeID" text not null references public."Committee" ("committeeID"),
  title         text not null,
  content       jsonb not null  -- Tiptap editor document
);

-- ---------- News ----------

create table if not exists public."Updates" (
  "updateID" text primary key,
  title      text not null,
  content    text not null,
  time       timestamptz not null default now(),
  href       text  -- image URL
);

create table if not exists public."Announcement" (
  "announcementID" text primary key,
  title            text not null,
  content          text not null,
  date             date not null default current_date,
  href             text
);

-- ---------- Indexes for the lookups the API makes ----------

create index if not exists delegation_committee_idx      on public."Delegation"      ("committeeID");
create index if not exists delegation_country_idx        on public."Delegation"      ("countryID");
create index if not exists committee_chair_committee_idx on public."Committee-Chair" ("committeeID");
create index if not exists delegate_speech_delegate_idx  on public."Delegate-Speech" ("delegateID");
create index if not exists chair_speech_chair_idx        on public."Chair-Speech"    ("chairID");
create index if not exists speech_tags_tag_idx           on public."Speech-Tags"     (tag);
create index if not exists resos_delegate_idx            on public."Resos"           ("delegateID");
create index if not exists resos_committee_idx           on public."Resos"           ("committeeID");
create index if not exists updates_time_idx              on public."Updates"         (time desc);

-- ---------- Access ----------
-- WARNING: the app does everything, including login, with the public anon key and
-- never signs in to Supabase. For it to work, anon must be able to read every table,
-- passwords included. The grants below allow only the operations the code uses, but
-- anyone with the site's public key can still perform them. Use sample data only
-- until login and writes move to the server.

do $$
declare
  t text;
begin
  foreach t in array array[
    'Committee', 'Country', 'Admin', 'Chair', 'Delegate', 'Delegation', 'Committee-Chair',
    'Speech', 'Delegate-Speech', 'Chair-Speech', 'Speech-Tags', 'Resos', 'Updates', 'Announcement'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "app access" on public.%I', t);
    execute format('create policy "app access" on public.%I for all to anon using (true) with check (true)', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

grant usage on schema public to anon, service_role;
grant insert, update, delete on public."Speech"          to anon;
grant insert                 on public."Delegate-Speech" to anon;
grant insert                 on public."Chair-Speech"    to anon;
grant insert, delete         on public."Speech-Tags"     to anon;
grant insert, update         on public."Resos"           to anon;
grant update ("resoPerms")   on public."Delegate"        to anon;

-- ---------- Storage ----------
-- Public bucket for live update images. Uploads use the service role key.

insert into storage.buckets (id, name, public)
values ('live-updates', 'live-updates', true)
on conflict (id) do update set public = true;

commit;
