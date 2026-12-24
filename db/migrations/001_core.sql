create extension if not exists btree_gist;
revoke create on schema public from public;

-- Better Auth's credential adapter uses a separate connection role.
create table "user" (
  id text primary key, name text not null, email text unique not null,
  "emailVerified" boolean not null, image text,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create table session (
  id text primary key, token text unique not null, "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now(),
  "ipAddress" text, "userAgent" text, "userId" text not null references "user" on delete cascade
);
create index session_owner on session ("userId");
create table account (
  id text primary key, "accountId" text not null, "providerId" text not null,
  "userId" text not null references "user" on delete cascade, "accessToken" text,
  "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz, scope text, password text,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create index account_owner on account ("userId");
create table verification (
  id text primary key, identifier text not null, value text not null, "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create index verification_key on verification (identifier);
grant select on "user", account to willow_auth;
grant select, insert, update, delete on session, verification to willow_auth;

create table staff (
  user_id text primary key references "user",
  scope text unique not null check (scope in ('desk','ivy','ellis'))
);
create table closures (
  period tstzrange not null, dentist_id text references staff(scope),
  check (not isempty(period))
);
create index closures_period on closures using gist (period);
grant select on closures to willow_app;

create table visits (
  id uuid primary key default gen_random_uuid(),
  dentist_id text not null references staff(scope) check (dentist_id <> 'desk'),
  service_id text not null, email text not null check (email in ('robin@example.com','sky@example.com')),
  period tstzrange not null check (
    not isempty(period) and lower_inc(period) and not upper_inc(period)
    and upper(period) is not null and upper(period) - lower(period) in
      (interval '45 minutes', interval '60 minutes', interval '75 minutes', interval '90 minutes')
  ),
  link_hash text unique not null check (link_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'active' check (status in ('active','cancelled')),
  constraint no_overlap exclude using gist (dentist_id with =, period with &&) where (status='active')
);
create index daily_schedule on visits (dentist_id, lower(period)) where status='active';
create table outbox (
  id bigint generated always as identity primary key,
  visit_id uuid not null references visits, recipient text not null, body text not null
);
create index outbox_visit on outbox (visit_id, id desc);
grant select, insert on visits to willow_app;
grant update (status, period) on visits to willow_app;
grant select, insert on outbox to willow_app;
