create extension if not exists pgcrypto;

create table if not exists public.pricing_tiers (
  id uuid primary key default gen_random_uuid(),
  min_tokens integer not null unique check (min_tokens >= 0),
  price_per_token numeric(12,2) not null check (price_per_token >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.sales_team (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.team_sales (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.sales_team(id) on delete cascade,
  tokens integer not null check (tokens > 0),
  price_per_token numeric(12,2) not null check (price_per_token >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  sale_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_team_sales_member on public.team_sales(team_member_id);
create index if not exists idx_team_sales_date on public.team_sales(sale_date desc);

create table if not exists public.owner_revenue (
  id uuid primary key default gen_random_uuid(),
  total_revenue numeric(12,2) not null check (total_revenue >= 0),
  revenue_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_owner_revenue_date on public.owner_revenue(revenue_date desc);

insert into public.pricing_tiers (min_tokens, price_per_token)
values
  (0, 0.90),
  (100, 0.95)
on conflict (min_tokens) do nothing;

alter table public.pricing_tiers enable row level security;
alter table public.sales_team enable row level security;
alter table public.team_sales enable row level security;
alter table public.owner_revenue enable row level security;

drop policy if exists "anon full pricing_tiers" on public.pricing_tiers;
create policy "anon full pricing_tiers"
  on public.pricing_tiers
  for all
  to anon
  using (true)
  with check (true);

drop policy if exists "anon full sales_team" on public.sales_team;
create policy "anon full sales_team"
  on public.sales_team
  for all
  to anon
  using (true)
  with check (true);

drop policy if exists "anon full team_sales" on public.team_sales;
create policy "anon full team_sales"
  on public.team_sales
  for all
  to anon
  using (true)
  with check (true);

drop policy if exists "anon full owner_revenue" on public.owner_revenue;
create policy "anon full owner_revenue"
  on public.owner_revenue
  for all
  to anon
  using (true)
  with check (true);
