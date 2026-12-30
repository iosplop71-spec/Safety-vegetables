-- Shop can mark a KHQR / ABA order as paid after they see the transfer.
-- Customer still scans the static QR and types the total in their bank app.
-- Do not run this from the agent. SQL Editor, existing projects:
--   after 20241229_driver_app.sql
-- New projects that run current schema.sql already include these objects.
--
-- Mark a shop account (Auth user must already exist — do not invent a password):
--   insert into public.shop_staff (user_id)
--   select id from auth.users where lower(email) = lower('SHOP_EMAIL_HERE')
--   on conflict (user_id) do update set active = true;

create table if not exists public.shop_staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.shop_staff enable row level security;

grant select on table public.shop_staff to authenticated;

drop policy if exists "own shop staff row" on public.shop_staff;
create policy "own shop staff row" on public.shop_staff
  for select to authenticated
  using ((select auth.uid()) = user_id);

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
