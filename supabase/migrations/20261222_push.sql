-- Mitteilungen "Du bist dran". Beide Tabellen sind nur für die Funktion "push" lesbar (RLS ohne Regeln).
create table if not exists public.push_subs (
  endpoint text primary key,
  player smallint not null check (player between 0 and 7),
  sub jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.push_meta (
  key text primary key,
  value jsonb,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
alter table public.push_meta enable row level security;
revoke all on public.push_subs, public.push_meta from anon, authenticated;
grant all on public.push_subs, public.push_meta to service_role;
