-- Convert quote_delivery_fee from dollar-like 1.0 / 0.25-per-km units into riel.
-- Product prices are already riel. Same distance formula: 1.0 within 3 km, then +0.25 per km,
-- scaled by 4000 (≈ $1). Saver remains 25% off; priority adds 3000៛.
-- Run this in the SQL Editor on an existing project. New projects that run the current
-- supabase/schema.sql already include this function and can skip this file.
-- Do not rewrite past orders; only new quotes and place_order calls use the new fee.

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
