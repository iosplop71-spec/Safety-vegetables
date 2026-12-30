-- Fix: permission denied for table categories (and other catalog tables).
-- RLS policies were present but PostgREST roles had no GRANT SELECT.
-- Run once in the Supabase SQL Editor on the existing project. Safe to re-run.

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

alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.products enable row level security;
alter table public.product_option_groups enable row level security;
alter table public.product_options enable row level security;
alter table public.promos enable row level security;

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
