create table if not exists social_channels (
  network      text not null,
  account_id   text not null,
  page_id      text,
  name         text not null,
  access_token text not null,
  connected_at timestamptz not null default now(),
  expires_at   timestamptz,
  primary key (network, account_id)
);

create table if not exists social_posts (
  id           uuid primary key default gen_random_uuid(),
  caption      text not null,
  overrides    jsonb not null default '{}'::jsonb,
  media_url    text,
  targets      text[] not null,
  scheduled_at timestamptz not null,
  status       jsonb not null default '{}'::jsonb,
  lease_until  timestamptz,
  lease_owner  text,
  created_at   timestamptz not null default now()
);

create index if not exists social_posts_due
  on social_posts (scheduled_at)
  where lease_until is null;
