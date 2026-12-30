# Khmer Safe Vegetable (KSV Market)

Customer-facing grocery app (Expo / React Native + TypeScript). Catalog, cart, checkout, and order tracking talk to **Supabase** (Postgres + Auth + Realtime). There is no mock catalog, no fake OTP, and no “simulate next status” control.

Forest-green UI (`#1A4D2E`) on cream (`#FDFBF7`). Product photos stay in `assets/products/` and are resolved by `imageFile` (WebP map in `src/data/productImages.ts`). `src/data/catalog.ts` is the **seed source** for SQL only — the running app reads `products` from Postgres.

Follow **[SETUP-SUPABASE.md](./SETUP-SUPABASE.md)** first (copy `.env.example` → `.env`, SQL, `npx expo start -c`). The screenshots that say the app is not configured mean there is no filled `.env` next to `package.json` yet.

## 1. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run **`supabase/schema.sql`** (tables, RLS, `place_order` / `cancel_order` RPCs, realtime).
3. Run **`supabase/seed.sql`** (142 catalog products + sample option groups + promos `KSV10` / `WELCOME`). On an existing database that still has the old menu, also run `supabase/migrations/sync_menu_from_shop_xlsx.sql`. On an existing project that already ran an older `schema.sql`, run `supabase/migrations/20241227_add_cancelled_status.sql` then `supabase/migrations/20241227_customer_account_features.sql`.
   - Regenerate seed after catalog edits: `npm run seed:sql`
4. Authentication → URL configuration:
   - Site URL: `ksv-market://auth/callback`
   - Redirect URLs: `ksv-market://auth/callback`, `exp://127.0.0.1:8081`, and `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
5. Authentication → Providers:
   - **Email**: enable confirmations (signup verify) and the reset-password flow.
   - **Phone**: enable and attach **Twilio** (or MessageBird) in Auth settings. The app normalizes numbers to E.164 with default country **+855**.
   - **Google** and **Facebook**: enable and paste the client IDs/secrets in the dashboard (not in chat).
   - **TikTok** is not a first-class Expo or Supabase provider. Deploy the Edge Function below.

Copy `.env.example` to `.env` and fill placeholders locally. **Never paste real secrets into chat.** `.env` is gitignored.

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

Optional Expo keys (still placeholders in `.env.example`):

```
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_FACEBOOK_APP_ID=
EXPO_PUBLIC_TIKTOK_CLIENT_KEY=
```

Google/Facebook **client secrets** stay in the provider consoles and the Supabase dashboard. Twilio tokens stay in Supabase Auth / Edge Function secrets (`TWILIO_*`), never `EXPO_PUBLIC_*`.

Restart Expo after changing `.env` (`npx expo start`).

## 2. TikTok sign-in (custom OAuth)

Expo AuthSession opens TikTok Login Kit; `supabase/functions/tiktok-oauth` exchanges the code, upserts `profiles.tiktok_user_id`, and returns a Supabase session.

```bash
npx supabase functions deploy tiktok-oauth
npx supabase secrets set TIKTOK_CLIENT_KEY=your_tiktok_client_key
npx supabase secrets set TIKTOK_CLIENT_SECRET=your_tiktok_client_secret
```

`supabase/config.toml` sets `verify_jwt = false` for that function so an unauthenticated client can finish the callback. Redirect URI: `ksv-market://auth/callback`.

## 3. Run the app

```bash
npx expo start
```

Press `w` for web, or scan the QR with Expo Go / a development build.

Sessions persist in **expo-secure-store** (chunked; web uses `localStorage`).

## App flow

- **Shop** — live `products` + realtime price/stock. Address-first header uses `saved_addresses` / `expo-location`.
- **Product** — option groups, out-of-stock options disabled (in-stock preferred), note, qty, Add to Basket.
- **Cart** — synced to `cart_items`.
- **Checkout** — deliver to someone else, Standard / Priority / Saver, promo vs `promos`, COD or prepaid KHQR (`payment_status = pending`). Place order calls RPC `place_order` (inserts `orders` + `order_items`, clears `cart_items`). No cutlery toggle.
- **Tracker** — realtime `pending → preparing → out_for_delivery → delivered` (or `cancelled` while still pending). A driver accept sets preparing and `driver_id`; later driver actions set out for delivery then delivered. Reorder adds the same lines back to the cart.
- **Profile** — name, phone, and provider avatar (`updateProfile`). Wishlist hearts sync to `wishlist_items` (sign-in required, same as cart).
- **Password reset** — email link `ksv-market://auth/callback` opens **New password** (`PASSWORD_RECOVERY`).
- **Push** — Expo push token stored in `device_push_tokens`. Deploy `notify-order-status` and a Database Webhook on `orders` UPDATE (see SETUP-SUPABASE.md). No KHQR QR flow in this repo. The driver app is a separate Expo project at `C:\Users\MSI\ksv-driver`.

Offline: a blocking overlay reads **No Internet Connection — KSV Market requires an active Wi-Fi or mobile data connection to sync prices, orders, and delivery status**. Checkout mutations are disabled while offline.

Delivery fee uses `STORE_LOCATION` / Haversine in `src/utils/delivery.ts` (`Number.isFinite`) and the matching SQL in `quote_delivery_fee`.

## Product photos

Drop originals into `assets/products/`, then `npm run optimize-images` (WebP, max 1024px). Keep `placeholder.jpg`. Seed `image_file` names must match the files.

## Delivery map / Google Maps API key

You do **not** need a Google Maps API key to try the picker.

| Surface | Without a key | With `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` |
| --- | --- | --- |
| Web | OpenStreetMap tiles, tap to drop a pin, GPS still works on `localhost` | Google Maps JavaScript tiles |
| Expo Go (iOS) | Apple Maps | Unchanged |
| Expo Go (Android) | Google Maps bundled in Expo Go | Unchanged |

Store builds that use Google Maps on Android/iOS need native keys in the `react-native-maps` config plugin — see [Expo MapView](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/).
