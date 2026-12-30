# Set up Supabase for KSV Market

The Shop and Sign-in screens show “Supabase is not configured” until a real `.env` exists **in this repo root** (next to `package.json` and `app.json`). `.env.example` is a template only — Expo does **not** load it.

Do not paste keys into chat. The anon key is a public client key; keep the **service_role** key out of the app.

## Numbered steps

1. Open [https://supabase.com](https://supabase.com), sign in, and open your project (or create a **new** one and wait until it is ready).
2. In the project, go to **Project Settings → API** (left sidebar: **Settings**, then **API**).
3. Copy the two client values from that page (never paste them into chat):
   - **Project URL** — host only, like `https://abcdefgh.supabase.co`. Do **not** append `/rest/v1/`. This is `EXPO_PUBLIC_SUPABASE_URL`.
   - **Publishable** key (`sb_publishable_…`) **or** legacy **anon public** JWT (`eyJ…`). Put that in `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Do **not** copy **service_role** or `sb_secret_`.
4. In `C:\Users\MSI\ksv-market` (the folder that contains `package.json`), copy the template if `.env` is missing:
   ```bat
   copy .env.example .env
   ```
   Open `.env` in a text editor. Set the URL and the client key on your machine:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_…   (or the legacy eyJ… anon JWT)
   ```
   Until that key is a real `sb_publishable_` or `eyJ` value (not `your_supabase_anon_key`), Shop and Sign-in will still say Supabase is not configured. After you save `.env`, run `npx expo start -c`.

   `@supabase/supabase-js` v2 accepts publishable keys (`apikey` header, not Bearer). If catalog/auth still 401 after a cache-cleared start, use **Project Settings → API → legacy anon public JWT** (`eyJ…`) in the same env var instead.
5. In Supabase, open **SQL Editor**. Paste and run `supabase/schema.sql`, then paste and run `supabase/seed.sql` (142 products, `image_file` is `*.webp`). An empty Shop grid means this query returned zero rows (seed not run), not broken WebP. Missing photos still show a placeholder. If an older seed used `.jpg`, run `supabase/migrations/20241223_image_file_webp.sql`. If the live database still has the previous 184-item menu, run `supabase/migrations/sync_menu_from_shop_xlsx.sql` (upserts the new list; deletes unused products; marks leftover rows `in_stock = false` when carts or orders still reference them).

   If Shop shows **permission denied for table categories**, the seed is fine — `anon` was missing `GRANT SELECT`. Run `supabase/migrations/fix_catalog_read_policies.sql` once in the SQL Editor, then reload the app.

   **Existing project (already ran schema.sql earlier):** run these files in order in the SQL Editor:
   1. `supabase/migrations/20241227_add_cancelled_status.sql` (adds `cancelled` to `order_status` — must be its own run so Postgres can commit the enum value).
   2. `supabase/migrations/20241227_customer_account_features.sql` (wishlist, Expo push tokens, `cancel_order`, RLS).
   3. `supabase/migrations/20241229_driver_app.sql` (`drivers` table, `driver_id` on orders, accept/advance RPCs). Then mark a driver (see below).

   New projects that run the current `schema.sql` already have those objects and can skip the two migration files.

   **Password reset:** Authentication → URL configuration must include `ksv-market://auth/callback` (and `exp://127.0.0.1:8081` for Expo Go). The reset email opens that link; the app then shows **New password**.

   **Order push alerts (optional, no new invented secrets):**
   1. `npx supabase functions deploy notify-order-status`
   2. Dashboard → Database → Webhooks → create webhook on table `orders`, event **UPDATE**, HTTP POST to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/notify-order-status`. Header `Authorization: Bearer <service_role JWT from Project Settings → API>` (the same service_role you already have — do not put it in the Expo app).
   3. Optional: Dashboard → Edge Functions → Secrets → `EXPO_ACCESS_TOKEN` if you use an Expo access token for the Push API. Leave it unset if you do not have one.
   4. Remote push needs a development or production build. Expo Go on Android does not receive remote FCM (SDK 53+). While the app is open, status changes still show a local notification.

6. From the same repo root, start Expo with a clean cache so Metro picks up `.env`:
   ```bat
   npx expo start -c
   ```

Enable **Authentication → Providers** (Email, Phone, Google, Facebook) when you want sign-in. TikTok uses the Edge Function in `supabase/functions/tiktok-oauth` (see README).

**Driver app (`C:\Users\MSI\ksv-driver`):** after the driver SQL is applied, create the Auth user yourself (Dashboard → Authentication → Users → Add user, or sign up in the customer app). Do not invent a password here. Then mark that email as a driver:

```sql
insert into public.drivers (user_id)
select id from auth.users where lower(email) = lower('DRIVER_EMAIL_HERE')
on conflict (user_id) do update set active = true;
```

Replace `DRIVER_EMAIL_HERE` with the real email. If that returns 0 rows, the Auth user does not exist yet.

**Web OAuth / PKCE:** Google/Facebook on Expo web must complete in the **same browser tab** so the PKCE verifier in `localStorage` is still there. The app now does that (no popup). If you still see “PKCE code verifier not found”, use **email + password** (or phone) on web, or sign in with Google from Expo Go / a native build. Add `http://localhost:8081/auth/callback` (and your preview origin) under Authentication → URL configuration.

## How the app reads env (no `app.config.ts` extra needed)

Expo SDK 58 loads `.env` from the **project root** and inlines `process.env.EXPO_PUBLIC_*` at bundle time (`src/lib/env.ts`).

| Wrong | Right |
| --- | --- |
| Only `.env.example` exists | Copy it to `.env` and fill real values |
| `.env` in `src/` or `supabase/` | `.env` next to `package.json` |
| Restart without clearing cache after first `.env` | `npx expo start -c` |
| `app.config.ts` `extra` / `expo-constants` | Not required for these `EXPO_PUBLIC_` vars |

After you change `.env`, reload the app (or run `npx expo start -c` again).
