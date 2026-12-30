-- KSV Market — customer account features (existing projects).
-- SQL Editor: run 20241227_add_cancelled_status.sql FIRST, then this file.
-- If you see "unsafe use of new value cancelled", the enum add was not committed yet.
-- New projects: supabase/schema.sql already includes these objects.

-- ---------------------------------------------------------------------------
-- Wishlist (per signed-in user)
-- ---------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists wishlist_items_product_idx on public.wishlist_items (product_id);

-- ---------------------------------------------------------------------------
-- Expo push tokens
-- ---------------------------------------------------------------------------
create table if not exists public.device_push_tokens (
  expo_push_token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null default 'unknown',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists device_push_tokens_user_idx on public.device_push_tokens (user_id);

drop trigger if exists device_push_tokens_set_updated_at on public.device_push_tokens;
create trigger device_push_tokens_set_updated_at
  before update on public.device_push_tokens
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- cancel_order — pending only (orders RLS is SELECT-only)
-- ---------------------------------------------------------------------------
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

-- Move a device token to the signed-in user (same phone can switch accounts).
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

-- ---------------------------------------------------------------------------
-- RLS + GRANTs (tables must be granted even when RLS allows the row)
-- ---------------------------------------------------------------------------
alter table public.wishlist_items enable row level security;
alter table public.device_push_tokens enable row level security;

grant select, insert, delete on table public.wishlist_items to authenticated;
grant select, insert, update, delete on table public.device_push_tokens to authenticated;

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

alter table public.wishlist_items replica identity full;

do $$ begin
  alter publication supabase_realtime add table public.wishlist_items;
exception when duplicate_object then null;
end $$;
