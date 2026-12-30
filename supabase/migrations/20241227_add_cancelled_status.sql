-- Run this FIRST on an existing KSV project, then run 20241227_customer_account_features.sql.
-- Postgres cannot use a new enum value in the same transaction that adds it.
-- New projects that run supabase/schema.sql already include `cancelled` and can skip this file.

alter type public.order_status add value if not exists 'cancelled';
