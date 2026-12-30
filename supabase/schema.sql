-- KSV Market — run this once in the Supabase SQL editor on a new project.
-- Then run supabase/seed.sql (generated from src/data/catalog.ts).
-- Dashboard: Authentication → Providers (Email, Phone, Google, Facebook).
-- Phone: enable and attach Twilio (or MessageBird) in Auth settings.
-- TikTok is not a first-class Supabase/Expo provider; deploy supabase/functions/tiktok-oauth.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.order_status as enum ('pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.payment_method as enum ('cod', 'khqr');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.payment_status as enum ('pending', 'paid', 'failed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.speed_tier as enum ('saver', 'standard', 'priority');
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Catalog
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  name text not null,
  name_km text not null,
  icon text,
  sort_order integer not null default 0
);

create table if not exists public.subcategories (
  id text primary key,
  category_id text not null references public.categories (id) on delete cascade,
  name text not null,
  name_km text not null,
  sort_order integer not null default 0
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  name_km text not null,
  category_id text not null references public.categories (id),
  subcategory_id text not null references public.subcategories (id),
  price_riel numeric(12, 2) not null check (price_riel >= 0),
  unit text not null,
  image_file text not null,
  in_stock boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_option_groups (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  name text not null,
  name_km text not null,
  required boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.product_options (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.product_option_groups (id) on delete cascade,
  name text not null,
  name_km text not null,
  price_delta_riel numeric(12, 2) not null default 0,
  in_stock boolean not null default true,
  sort_order integer not null default 0
);

-- ---------------------------------------------------------------------------
-- Users
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  email text,
  avatar_url text,
  tiktok_user_id text unique,
  tiktok_username text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  pin_label text not null default '',
  pin_source text check (pin_source in ('gps', 'map', 'preset')),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists saved_addresses_one_default
  on public.saved_addresses (user_id)
  where is_default;

create table if not exists public.drivers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Cart / promos / orders
-- ---------------------------------------------------------------------------
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  quantity integer not null check (quantity > 0),
  note text not null default '',
  selected_options jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, note, selected_options)
);

create table if not exists public.wishlist_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists wishlist_items_product_idx on public.wishlist_items (product_id);

create table if not exists public.device_push_tokens (
  expo_push_token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null default 'unknown',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists device_push_tokens_user_idx on public.device_push_tokens (user_id);

create table if not exists public.promos (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null default '',
  kind text not null check (kind in ('percent', 'fixed')),
  value numeric(12, 2) not null check (value > 0),
  min_subtotal_riel numeric(12, 2) not null default 0,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  driver_id uuid references auth.users (id) on delete set null,
  status public.order_status not null default 'pending',
  payment_method public.payment_method not null,
  payment_status public.payment_status not null default 'pending',
  speed_tier public.speed_tier not null default 'standard',
  deliver_to_someone_else boolean not null default false,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  pin_label text not null default '',
  pin_source text,
  recipient_name text not null,
  recipient_phone text not null,
  instructions text not null default '',
  promo_code text,
  discount_riel numeric(12, 2) not null default 0,
  subtotal_riel numeric(12, 2) not null,
  delivery_fee_riel numeric(12, 2) not null,
  total_riel numeric(12, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text references public.products (id),
  name text not null,
  name_km text not null,
  unit text not null,
  unit_price_riel numeric(12, 2) not null,
  quantity integer not null check (quantity > 0),
  image_file text not null,
  note text not null default '',
  selected_options jsonb not null default '[]'::jsonb
);

create table if not exists public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  title text not null,
  detail text not null,
  at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_updated_idx on public.products (updated_at);
create index if not exists cart_items_user_idx on public.cart_items (user_id);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_driver_idx on public.orders (driver_id);
create index if not exists orders_queue_idx
  on public.orders (created_at desc)
  where status in ('pending', 'preparing');
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_events_order_idx on public.order_status_events (order_id, at);

-- ---------------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists cart_items_set_updated_at on public.cart_items;
create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists device_push_tokens_set_updated_at on public.device_push_tokens;
create trigger device_push_tokens_set_updated_at
  before update on public.device_push_tokens
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auth → profiles
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    new.email,
    new.phone,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        phone = coalesce(excluded.phone, public.profiles.phone),
        full_name = case
          when excluded.full_name <> '' then excluded.full_name
          else public.profiles.full_name
        end,
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, phone, raw_user_meta_data on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Delivery distance (matches src/utils/delivery.ts: STORE_LOCATION + toFixed(1))
-- ---------------------------------------------------------------------------
create or replace function public.distance_from_store_km(p_lat double precision, p_lng double precision)
returns numeric
language plpgsql
immutable
as $$
declare
  r constant double precision := 6371;
  lat1 constant double precision := 11.5564;
  lon1 constant double precision := 104.9282;
  lat2 double precision := p_lat;
  lng2 double precision := p_lng;
  dlat double precision;
  dlon double precision;
  a double precision;
  c double precision;
  dist double precision;
begin
  if lat2 is null or lng2 is null or lat2 <> lat2 or lng2 <> lng2 then
    lat2 := 11.5588;
    lng2 := 104.9310;
  end if;
  dlat := radians(lat2 - lat1);
  dlon := radians(lng2 - lon1);
  a := sin(dlat / 2) ^ 2
    + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ^ 2;
  c := 2 * atan2(sqrt(a), sqrt(1 - a));
  dist := r * c;
  if dist <> dist then
    return 0;
  end if;
  return round(dist::numeric, 1);
end;
$$;

create or replace function public.quote_delivery_fee(
  p_lat double precision,
  p_lng double precision,
  p_speed public.speed_tier
)
returns numeric
language plpgsql
immutable
as $$
declare
  km numeric := public.distance_from_store_km(p_lat, p_lng);
  units numeric;
  fee numeric;
begin
  -- Distance formula is unchanged (1.0 within 3 km, then +0.25 per km).
  -- Convert dollar-like units to riel to match product prices (~4000៛ per unit).
  units := case when km <= 3 then 1.0 else round((1.0 + (km - 3) * 0.25)::numeric, 2) end;
  fee := round(units * 4000);
  if p_speed = 'saver' then
    return round(fee * 0.75);
  elsif p_speed = 'priority' then
    return fee + 3000;
  end if;
  return fee;
end;
$$;

create or replace function public.cart_line_unit_price(p_base numeric, p_options jsonb)
returns numeric
language sql
immutable
as $$
  select p_base + coalesce((
    select sum(coalesce((opt->>'priceDeltaRiel')::numeric, 0))
    from jsonb_array_elements(coalesce(p_options, '[]'::jsonb)) opt
  ), 0);
$$;

-- ---------------------------------------------------------------------------
-- place_order — atomic insert orders + order_items, clear cart_items
-- ---------------------------------------------------------------------------
create or replace function public.place_order(
  p_payment_method public.payment_method,
  p_speed_tier public.speed_tier,
  p_deliver_to_someone_else boolean,
  p_address text,
  p_latitude double precision,
  p_longitude double precision,
  p_pin_label text,
  p_pin_source text,
  p_recipient_name text,
  p_recipient_phone text,
  p_instructions text,
  p_promo_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_fee numeric;
  v_total numeric;
  v_order_id uuid;
  v_public_id text;
  v_promo public.promos%rowtype;
  v_cart_count integer;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  if p_address is null or length(trim(p_address)) = 0 then
    raise exception 'Address required';
  end if;

  if p_latitude is null or p_longitude is null
     or p_latitude <> p_latitude or p_longitude <> p_longitude then
    raise exception 'Delivery pin required';
  end if;

  if p_recipient_name is null or length(trim(p_recipient_name)) = 0 then
    raise exception 'Recipient name required';
  end if;

  if p_recipient_phone is null or length(trim(p_recipient_phone)) = 0 then
    raise exception 'Recipient phone required';
  end if;

  perform pg_advisory_xact_lock(hashtext(uid::text));

  select count(*) into v_cart_count from public.cart_items where user_id = uid;
  if v_cart_count = 0 then
    raise exception 'Cart is empty';
  end if;

  if exists (
    select 1
    from public.cart_items c
    join public.products p on p.id = c.product_id
    where c.user_id = uid and p.in_stock = false
  ) then
    raise exception 'An item in your cart is out of stock';
  end if;

  select coalesce(sum(public.cart_line_unit_price(p.price_riel, c.selected_options) * c.quantity), 0)
    into v_subtotal
  from public.cart_items c
  join public.products p on p.id = c.product_id
  where c.user_id = uid;

  if p_promo_code is not null and length(trim(p_promo_code)) > 0 then
    select * into v_promo
    from public.promos
    where upper(code) = upper(trim(p_promo_code))
      and active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at >= now());

    if not found then
      raise exception 'Promo code is not valid';
    end if;

    if v_subtotal < v_promo.min_subtotal_riel then
      raise exception 'Promo minimum not met';
    end if;

    if v_promo.kind = 'percent' then
      v_discount := round(v_subtotal * v_promo.value / 100.0, 2);
    else
      v_discount := v_promo.value;
    end if;

    if v_discount > v_subtotal then
      v_discount := v_subtotal;
    end if;
  end if;

  v_fee := public.quote_delivery_fee(p_latitude, p_longitude, coalesce(p_speed_tier, 'standard'));
  v_total := round((v_subtotal + v_fee - v_discount)::numeric, 2);
  v_order_id := gen_random_uuid();
  v_public_id := 'KSV-' || upper(substr(replace(v_order_id::text, '-', ''), 1, 8));

  insert into public.orders (
    id, public_id, user_id, status, payment_method, payment_status, speed_tier,
    deliver_to_someone_else, address, latitude, longitude, pin_label, pin_source,
    recipient_name, recipient_phone, instructions, promo_code, discount_riel,
    subtotal_riel, delivery_fee_riel, total_riel
  ) values (
    v_order_id, v_public_id, uid, 'pending', p_payment_method, 'pending',
    coalesce(p_speed_tier, 'standard'),
    coalesce(p_deliver_to_someone_else, false),
    trim(p_address), p_latitude, p_longitude, coalesce(p_pin_label, ''), p_pin_source,
    trim(p_recipient_name), trim(p_recipient_phone), coalesce(p_instructions, ''),
    nullif(upper(trim(coalesce(p_promo_code, ''))), ''),
    v_discount, v_subtotal, v_fee, v_total
  );

  insert into public.order_items (
    order_id, product_id, name, name_km, unit, unit_price_riel, quantity,
    image_file, note, selected_options
  )
  select
    v_order_id,
    p.id,
    p.name,
    p.name_km,
    p.unit,
    public.cart_line_unit_price(p.price_riel, c.selected_options),
    c.quantity,
    p.image_file,
    c.note,
    c.selected_options
  from public.cart_items c
  join public.products p on p.id = c.product_id
  where c.user_id = uid;

  insert into public.order_status_events (order_id, status, title, detail)
  values (v_order_id, 'pending', 'Pending', 'Order received');

  delete from public.cart_items where user_id = uid;

  return jsonb_build_object('id', v_order_id, 'public_id', v_public_id);
end;
$$;

revoke all on function public.place_order(
  public.payment_method, public.speed_tier, boolean, text, double precision,
  double precision, text, text, text, text, text, text
) from public;
grant execute on function public.place_order(
  public.payment_method, public.speed_tier, boolean, text, double precision,
  double precision, text, text, text, text, text, text
) to authenticated;

create or replace function public.cancel_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_public_id text;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  if p_order_id is null then
    raise exception 'Order required';
  end if;

  update public.orders
  set status = 'cancelled'
  where id = p_order_id
    and user_id = uid
    and status = 'pending'
  returning public_id into v_public_id;

  if v_public_id is null then
    raise exception 'Only a pending order can be cancelled';
  end if;

  insert into public.order_status_events (order_id, status, title, detail)
  values (p_order_id, 'cancelled', 'Cancelled', 'You cancelled this order');

  return jsonb_build_object('id', p_order_id, 'public_id', v_public_id, 'status', 'cancelled');
end;
$$;

revoke all on function public.cancel_order(uuid) from public;
grant execute on function public.cancel_order(uuid) to authenticated;

create or replace function public.register_push_token(p_token text, p_platform text default 'unknown')
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;
  if p_token is null or length(trim(p_token)) = 0 then
    raise exception 'Token required';
  end if;

  insert into public.device_push_tokens (user_id, expo_push_token, platform)
  values (uid, trim(p_token), coalesce(nullif(trim(p_platform), ''), 'unknown'))
  on conflict (expo_push_token) do update
    set user_id = excluded.user_id,
        platform = excluded.platform,
        updated_at = now();
end;
$$;

revoke all on function public.register_push_token(text, text) from public;
grant execute on function public.register_push_token(text, text) to authenticated;

create or replace function public.is_active_driver()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.drivers
    where user_id = (select auth.uid())
      and active = true
  );
$$;

revoke all on function public.is_active_driver() from public;
grant execute on function public.is_active_driver() to authenticated;

create or replace function public.is_shop_staff()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.shop_staff
    where user_id = (select auth.uid())
      and active = true
  );
$$;

revoke all on function public.is_shop_staff() from public;
grant execute on function public.is_shop_staff() to authenticated;

create or replace function public.accept_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_order public.orders%rowtype;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1 from public.drivers where user_id = uid and active = true
  ) then
    raise exception 'Not a driver';
  end if;

  if p_order_id is null then
    raise exception 'Order required';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_order_id::text));

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'This order was cancelled';
  end if;

  if v_order.status not in ('pending', 'preparing') then
    raise exception 'This order is not available';
  end if;

  if v_order.driver_id is not null then
    if v_order.driver_id = uid then
      return jsonb_build_object('id', v_order.id, 'public_id', v_order.public_id, 'status', v_order.status);
    end if;
    raise exception 'Another driver already took this order';
  end if;

  if v_order.status = 'pending' then
    update public.orders
    set driver_id = uid, status = 'preparing'
    where id = p_order_id;

    insert into public.order_status_events (order_id, status, title, detail)
    values (p_order_id, 'preparing', 'Preparing', 'A driver accepted your order');
  else
    update public.orders
    set driver_id = uid
    where id = p_order_id;

    insert into public.order_status_events (order_id, status, title, detail)
    values (p_order_id, 'preparing', 'Driver assigned', 'A driver is taking this order');
  end if;

  return jsonb_build_object('id', p_order_id, 'public_id', v_order.public_id, 'status', 'preparing');
end;
$$;

revoke all on function public.accept_order(uuid) from public;
grant execute on function public.accept_order(uuid) to authenticated;

create or replace function public.driver_set_order_status(p_order_id uuid, p_status public.order_status)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_order public.orders%rowtype;
  v_title text;
  v_detail text;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1 from public.drivers where user_id = uid and active = true
  ) then
    raise exception 'Not a driver';
  end if;

  if p_order_id is null then
    raise exception 'Order required';
  end if;

  if p_status not in ('out_for_delivery', 'delivered') then
    raise exception 'Invalid status';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_order_id::text));

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'Cancelled orders cannot be delivered';
  end if;

  if v_order.driver_id is null or v_order.driver_id <> uid then
    raise exception 'This order is not assigned to you';
  end if;

  if p_status = 'out_for_delivery' then
    if v_order.status not in ('pending', 'preparing') then
      raise exception 'Order cannot go out for delivery from this status';
    end if;
    v_title := 'Out for Delivery';
    v_detail := 'Driver is on the way';
  else
    if v_order.status <> 'out_for_delivery' then
      raise exception 'Mark the order out for delivery before delivered';
    end if;
    v_title := 'Delivered';
    v_detail := 'Arrived at destination';
  end if;

  update public.orders
  set status = p_status
  where id = p_order_id;

  insert into public.order_status_events (order_id, status, title, detail)
  values (p_order_id, p_status, v_title, v_detail);

  return jsonb_build_object('id', p_order_id, 'public_id', v_order.public_id, 'status', p_status);
end;
$$;

revoke all on function public.driver_set_order_status(uuid, public.order_status) from public;
grant execute on function public.driver_set_order_status(uuid, public.order_status) to authenticated;

create or replace function public.confirm_order_paid(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_order public.orders%rowtype;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1 from public.shop_staff where user_id = uid and active = true
  ) then
    raise exception 'Not shop staff';
  end if;

  if p_order_id is null then
    raise exception 'Order required';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_order_id::text));

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'Cancelled orders cannot be marked paid';
  end if;

  if v_order.payment_method <> 'khqr' then
    raise exception 'Only prepaid KHQR / ABA orders can be marked paid here';
  end if;

  if v_order.payment_status = 'paid' then
    return jsonb_build_object(
      'id', v_order.id,
      'public_id', v_order.public_id,
      'payment_status', v_order.payment_status
    );
  end if;

  update public.orders
  set payment_status = 'paid'
  where id = p_order_id;

  return jsonb_build_object(
    'id', p_order_id,
    'public_id', v_order.public_id,
    'payment_status', 'paid'
  );
end;
$$;

revoke all on function public.confirm_order_paid(uuid) from public;
grant execute on function public.confirm_order_paid(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.products enable row level security;
alter table public.product_option_groups enable row level security;
alter table public.product_options enable row level security;
alter table public.promos enable row level security;
alter table public.profiles enable row level security;
alter table public.saved_addresses enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_events enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.device_push_tokens enable row level security;
alter table public.drivers enable row level security;
alter table public.shop_staff enable row level security;

grant usage on schema public to anon, authenticated;

grant select on table
  public.categories,
  public.subcategories,
  public.products,
  public.product_option_groups,
  public.product_options,
  public.promos
to anon, authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.saved_addresses to authenticated;
grant select, insert, update, delete on table public.cart_items to authenticated;
grant select on table public.orders to authenticated;
grant select on table public.order_items to authenticated;
grant select on table public.order_status_events to authenticated;
grant select, insert, delete on table public.wishlist_items to authenticated;
grant select, insert, update, delete on table public.device_push_tokens to authenticated;
grant select on table public.drivers to authenticated;
grant select on table public.shop_staff to authenticated;

-- Public catalog (shop UX: browse prices without an account)
drop policy if exists "categories are readable" on public.categories;
create policy "categories are readable" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "subcategories are readable" on public.subcategories;
create policy "subcategories are readable" on public.subcategories
  for select to anon, authenticated using (true);

drop policy if exists "products are readable" on public.products;
create policy "products are readable" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "option groups are readable" on public.product_option_groups;
create policy "option groups are readable" on public.product_option_groups
  for select to anon, authenticated using (true);

drop policy if exists "options are readable" on public.product_options;
create policy "options are readable" on public.product_options
  for select to anon, authenticated using (true);

drop policy if exists "active promos are readable" on public.promos;
create policy "active promos are readable" on public.promos
  for select to anon, authenticated using (
    active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at >= now())
  );

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own addresses" on public.saved_addresses;
create policy "own addresses" on public.saved_addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own cart" on public.cart_items;
create policy "own cart" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own wishlist" on public.wishlist_items;
create policy "own wishlist" on public.wishlist_items
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own push tokens" on public.device_push_tokens;
create policy "own push tokens" on public.device_push_tokens
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own orders" on public.orders;
create policy "own orders" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "own order items" on public.order_items;
create policy "own order items" on public.order_items
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

drop policy if exists "own order events" on public.order_status_events;
create policy "own order events" on public.order_status_events
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

drop policy if exists "own driver row" on public.drivers;
create policy "own driver row" on public.drivers
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "drivers read queue and assigned orders" on public.orders;
create policy "drivers read queue and assigned orders" on public.orders
  for select to authenticated
  using (
    public.is_active_driver()
    and (
      status in ('pending', 'preparing')
      or driver_id = (select auth.uid())
    )
  );

drop policy if exists "drivers read order items" on public.order_items;
create policy "drivers read order items" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and public.is_active_driver()
        and (
          o.status in ('pending', 'preparing')
          or o.driver_id = (select auth.uid())
        )
    )
  );

drop policy if exists "drivers read order events" on public.order_status_events;
create policy "drivers read order events" on public.order_status_events
  for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and public.is_active_driver()
        and (
          o.status in ('pending', 'preparing')
          or o.driver_id = (select auth.uid())
        )
    )
  );

drop policy if exists "own shop staff row" on public.shop_staff;
create policy "own shop staff row" on public.shop_staff
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "shop staff read all orders" on public.orders;
create policy "shop staff read all orders" on public.orders
  for select to authenticated
  using (public.is_shop_staff());

drop policy if exists "shop staff read all order items" on public.order_items;
create policy "shop staff read all order items" on public.order_items
  for select to authenticated
  using (public.is_shop_staff());

drop policy if exists "shop staff read all order events" on public.order_status_events;
create policy "shop staff read all order events" on public.order_status_events
  for select to authenticated
  using (public.is_shop_staff());

-- ---------------------------------------------------------------------------
-- Realtime (prices, stock, order tracker, cart)
-- ---------------------------------------------------------------------------
alter table public.products replica identity full;
alter table public.product_options replica identity full;
alter table public.cart_items replica identity full;
alter table public.orders replica identity full;
alter table public.order_status_events replica identity full;
alter table public.wishlist_items replica identity full;

do $$ begin
  alter publication supabase_realtime add table public.products;
exception when duplicate_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.product_options;
exception when duplicate_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.cart_items;
exception when duplicate_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.order_status_events;
exception when duplicate_object then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.wishlist_items;
exception when duplicate_object then null;
end $$;
