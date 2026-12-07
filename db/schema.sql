-- RedZaap schema. Apply with `npm run db:migrate` (idempotent).

create table if not exists engagements (
  ref              text primary key,
  type             text not null check (type in ('web', 'api', 'surface', 'cloud')),
  target           text not null,
  host             text not null,
  root_domain      text not null,
  email            text not null,
  status           text not null default 'discovering',
  access_key       text not null,
  verify_token     text not null,
  approval_token   text,
  approval_email   text,
  verify_method    text,
  discovery        jsonb,
  discovery_error  text,
  ip               text,
  user_agent       text,
  created_at       timestamptz not null default now(),
  reported_at      timestamptz,
  verified_at      timestamptz
);

create index if not exists engagements_created_at_idx on engagements (created_at desc);
create index if not exists engagements_email_idx on engagements (lower(email));
create index if not exists engagements_ip_idx on engagements (ip);
create unique index if not exists engagements_approval_token_idx on engagements (approval_token) where approval_token is not null;

create table if not exists leads (
  id          bigserial primary key,
  kind        text not null check (kind in ('contact', 'sample-report')),
  name        text not null,
  email       text not null,
  company     text,
  message     text,
  created_at  timestamptz not null default now()
);

create index if not exists leads_created_at_idx on leads (created_at desc);
