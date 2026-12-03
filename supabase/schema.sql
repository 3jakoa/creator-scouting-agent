-- Outreach tracker. Run once in the Supabase SQL editor.
create table if not exists candidates (
  brand text not null,                 -- nicetomeet | comebelong | mingleo
  creator_key text not null,           -- platform:handle
  platform text, handle text, display_name text, profile_url text,
  email text default '', followers integer default 0, bio text,
  fit boolean, score integer default 0, evidence text, us_based text,
  ugc_quality integer, age_signal text default '', content_summary text, personal_hook text,
  status text not null default 'new',  -- new | contacted | replied | on_trybe | no
  raw jsonb,
  found_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (brand, creator_key)
);
create index if not exists candidates_status on candidates (brand, status, found_at desc);

create table if not exists scout_runs (
  id bigserial primary key,
  ran_at timestamptz not null default now(),
  brand text not null,
  found integer not null,
  new_fits integer not null,
  apify_usd numeric(10,4) not null default 0
);

-- Only the server (service role key) reads and writes. No public access.
alter table candidates enable row level security;
alter table scout_runs enable row level security;
