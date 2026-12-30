-- KSV Driver app — run AFTER customer migrations on an existing project:
--   1) supabase/migrations/20241227_add_cancelled_status.sql
--   2) supabase/migrations/20241227_customer_account_features.sql
--   3) this file
-- New projects: current supabase/schema.sql already includes these objects.
--
-- Mark a driver (account must already exist — do not invent a password):
--   insert into public.drivers (user_id)
--   select id from auth.users where lower(email) = lower('DRIVER_EMAIL_HERE')
--   on conflict (user_id) do update set active = true;

-- ---------------------------------------------------------------------------
-- drivers
-- ---------------------------------------------------------------------------
create table if not exists public.drivers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists driver_id uuid references auth.users (id) on delete set null;

create index if not exists orders_driver_idx on public.orders (driver_id);
create index if not exists orders_queue_idx
  on public.orders (created_at desc)
  where status in ('pending', 'preparing');

-- ---------------------------------------------------------------------------
-- Helpers / RPCs
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.drivers enable row level security;

grant select on table public.drivers to authenticated;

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
