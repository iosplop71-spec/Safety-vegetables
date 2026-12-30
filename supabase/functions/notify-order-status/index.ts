// Sends Expo push when an order status changes.
// Deploy: `npx supabase functions deploy notify-order-status`
// Dashboard → Database → Webhooks: table `orders`, UPDATE, POST this function URL.
// Header: Authorization: Bearer <service_role JWT from Project Settings → API>
// Optional secret (Dashboard → Edge Functions → Secrets, do not invent one): EXPO_ACCESS_TOKEN
// Expo Go on Android does not receive remote push (SDK 53+). Use a development or production build.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const STATUS_COPY: Record<string, { title: string; detail: string }> = {
  pending: { title: 'Order received', detail: 'We have your order' },
  preparing: { title: 'Preparing', detail: 'The store is packing your items' },
  out_for_delivery: { title: 'Out for delivery', detail: 'A driver is on the way' },
  delivered: { title: 'Delivered', detail: 'Your order has arrived' },
  cancelled: { title: 'Order cancelled', detail: 'This order was cancelled' },
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const payload = (await req.json()) as {
      type?: string;
      record?: Record<string, unknown>;
      old_record?: Record<string, unknown>;
    };
    const record = payload.record ?? {};
    const previous = payload.old_record ?? {};
    const orderId = typeof record.id === 'string' ? record.id : '';
    const userId = typeof record.user_id === 'string' ? record.user_id : '';
    const status = typeof record.status === 'string' ? record.status : '';
    const publicId = typeof record.public_id === 'string' ? record.public_id : 'KSV';
    const previousStatus = typeof previous.status === 'string' ? previous.status : '';

    if (!orderId || !userId || !status) return json({ ok: true, skipped: 'incomplete record' });
    if (previousStatus && previousStatus === status) return json({ ok: true, skipped: 'status unchanged' });

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !serviceKey) return json({ error: 'Supabase admin env is missing' }, 500);

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: tokens, error } = await admin
      .from('device_push_tokens')
      .select('expo_push_token')
      .eq('user_id', userId);
    if (error) throw error;
    const recipients = (tokens ?? [])
      .map((row) => row.expo_push_token)
      .filter((token): token is string => typeof token === 'string' && token.length > 0);
    if (recipients.length === 0) return json({ ok: true, sent: 0 });

    const copy = STATUS_COPY[status] ?? { title: 'Order update', detail: `Status: ${status}` };
    const messages = recipients.map((to) => ({
      to,
      sound: 'default',
      title: copy.title,
      body: `${publicId} · ${copy.detail}`,
      data: { orderId },
      channelId: 'orders',
    }));

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    };
    const expoAccess = Deno.env.get('EXPO_ACCESS_TOKEN');
    if (expoAccess) headers.Authorization = `Bearer ${expoAccess}`;

    const pushRes = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers,
      body: JSON.stringify(messages),
    });
    const pushBody = await pushRes.json().catch(() => null);
    if (!pushRes.ok) {
      return json({ error: 'Expo push failed', status: pushRes.status, body: pushBody }, 502);
    }
    return json({ ok: true, sent: recipients.length, expo: pushBody });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : 'Push failed';
    return json({ error: message }, 500);
  }
});
