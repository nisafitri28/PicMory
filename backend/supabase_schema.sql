-- PicMory starter schema for Supabase/Postgres.
-- Run in Supabase SQL Editor, then review and enable production-grade policies.

create extension if not exists pgcrypto;

create type public.user_role as enum ('customer', 'admin', 'supplier');
create type public.order_status as enum (
  'waiting_payment', 'payment_success', 'accepted', 'printing',
  'packing', 'shipped', 'completed', 'cancelled'
);
create type public.payment_status as enum (
  'waiting', 'processing', 'success', 'failed', 'cancelled'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipient_name text not null,
  phone text not null,
  province text not null,
  city text not null,
  district text not null,
  postal_code text not null,
  full_address text not null,
  courier_note text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.frames (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  preview_url text,
  overlay_url text,
  is_premium boolean not null default false,
  is_popular boolean not null default false,
  is_seasonal boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.frame_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  frame_id uuid not null references public.frames(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, frame_id)
);

create table public.photo_albums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  frame_id uuid references public.frames(id),
  layout_key text not null,
  jpg_url text not null,
  print_ready_url text,
  title text,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.print_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  base_price numeric(14,2) not null,
  sizes jsonb not null default '[]'::jsonb,
  paper_types jsonb not null default '[]'::jsonb,
  estimate_days int not null default 2,
  preview_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.profiles(id),
  address_id uuid not null references public.addresses(id),
  status public.order_status not null default 'waiting_payment',
  payment_status public.payment_status not null default 'waiting',
  payment_method text,
  product_total numeric(14,2) not null default 0,
  shipping_cost numeric(14,2) not null default 0,
  service_fee numeric(14,2) not null default 0,
  grand_total numeric(14,2) not null default 0,
  courier_name text,
  courier_service text,
  tracking_number text,
  payment_proof_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.print_products(id),
  album_id uuid references public.photo_albums(id),
  product_name text not null,
  size text not null,
  paper_type text not null,
  quantity int not null check (quantity > 0),
  unit_price numeric(14,2) not null,
  subtotal numeric(14,2) not null,
  print_ready_url text,
  created_at timestamptz not null default now()
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  note text,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.frame_favorites enable row level security;
alter table public.photo_albums enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.notifications enable row level security;

create policy "read own profile" on public.profiles for select using (auth.uid() = id);
create policy "update own profile" on public.profiles for update using (auth.uid() = id);
create policy "manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "manage own frame favorites" on public.frame_favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "manage own album" on public.photo_albums for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "read own notifications" on public.notifications for select using (auth.uid() = user_id);

-- Public catalog read policies
alter table public.frames enable row level security;
alter table public.print_products enable row level security;
create policy "read active frames" on public.frames for select using (is_active = true);
create policy "read active print products" on public.print_products for select using (is_active = true);

-- Order creation, price locking, admin policies, storage policies, and role checks
-- should be completed through secure Edge Functions before production release.

-- =========================================================
-- Premium membership starter schema
-- =========================================================
create type public.subscription_status as enum (
  'inactive', 'pending', 'active', 'past_due', 'cancelled', 'expired'
);

create table public.subscription_plans (
  id text primary key,
  name text not null,
  price numeric(14,2) not null check (price >= 0),
  duration_days int not null check (duration_days > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.subscription_plans (id, name, price, duration_days)
values
  ('monthly', 'Bulanan', 19000, 30),
  ('yearly', 'Tahunan', 149000, 365)
on conflict (id) do update set
  name = excluded.name,
  price = excluded.price,
  duration_days = excluded.duration_days;

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  status public.subscription_status not null default 'pending',
  started_at timestamptz,
  expires_at timestamptz,
  auto_renew boolean not null default true,
  payment_provider text,
  provider_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null,
  provider_transaction_id text,
  method text,
  amount numeric(14,2) not null check (amount >= 0),
  status public.payment_status not null default 'waiting',
  paid_at timestamptz,
  raw_callback jsonb,
  created_at timestamptz not null default now()
);

create unique index subscriptions_one_active_per_user
on public.subscriptions(user_id)
where status = 'active';

alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_payments enable row level security;

create policy "read active subscription plans"
on public.subscription_plans for select
using (is_active = true);

create policy "read own subscriptions"
on public.subscriptions for select
using (auth.uid() = user_id);

create policy "read own subscription payments"
on public.subscription_payments for select
using (auth.uid() = user_id);

-- Subscription creation, payment verification, renewal, cancellation,
-- and premium-access validation must run through secure server functions.
