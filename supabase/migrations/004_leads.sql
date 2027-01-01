-- Enquiries from every form on the site. Nobody can read or write this table from the app:
-- visitors go through submit_lead() in 005, and the owner reads it in the Supabase table editor.
create type public.vertical as enum ('solutions', 'learning', 'scaleup', 'simulation_mastery');
create type public.lead_status as enum ('new', 'routed', 'contacted', 'closed');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default 'MS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  vertical public.vertical not null,
  name text not null check (char_length(name) between 1 and 120),
  email text check (char_length(email) <= 200 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone text check (char_length(phone) <= 40),
  message text check (char_length(message) <= 4000),
  meta jsonb not null default '{}' check (jsonb_typeof(meta) = 'object' and pg_column_size(meta) <= 4000),
  placeholder_signup boolean not null default false,
  status public.lead_status not null default 'new',
  source_page text not null check (char_length(source_page) <= 120),
  utm jsonb not null default '{}' check (jsonb_typeof(utm) = 'object' and pg_column_size(utm) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create index on public.leads (created_at);
create index on public.leads (lower(email), created_at);
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, insert, update on public.leads to service_role;
