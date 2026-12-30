// TikTok is not a first-class Expo or Supabase Auth provider.
// Deploy: `npx supabase functions deploy tiktok-oauth`
// Secrets: TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET
// Dashboard: Edge Functions → tiktok-oauth → disable JWT verification (user is not signed in yet).
// Redirect URI must match the Expo Linking URL (ksv-market://auth/callback).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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
    const { code, redirectUri } = (await req.json()) as { code?: string; redirectUri?: string };
    if (!code || !redirectUri) return json({ error: 'code and redirectUri are required' }, 400);

    const clientKey = Deno.env.get('TIKTOK_CLIENT_KEY') ?? '';
    const clientSecret = Deno.env.get('TIKTOK_CLIENT_SECRET') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!clientKey || !clientSecret) return json({ error: 'TikTok secrets are not set' }, 500);
    if (!supabaseUrl || !serviceKey) return json({ error: 'Supabase admin env is missing' }, 500);

    const tokenRes = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }),
    });
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
      data?: { access_token?: string };
    };
    const tiktokAccess = tokenJson.access_token ?? tokenJson.data?.access_token;
    if (!tiktokAccess) {
      return json({ error: tokenJson.error_description ?? tokenJson.error ?? 'TikTok token exchange failed' }, 400);
    }

    const userRes = await fetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name',
      { headers: { Authorization: `Bearer ${tiktokAccess}` } },
    );
    const userJson = (await userRes.json()) as {
      data?: { user?: { open_id?: string; display_name?: string; avatar_url?: string } };
      error?: { message?: string };
    };
    const tiktokUser = userJson.data?.user;
    if (!tiktokUser?.open_id) {
      return json({ error: userJson.error?.message ?? 'TikTok user lookup failed' }, 400);
    }

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const email = `tiktok_${tiktokUser.open_id}@oauth.ksv.market`;
    const displayName = tiktokUser.display_name ?? 'TikTok customer';

    const { data: existing } = await admin
      .from('profiles')
      .select('id')
      .eq('tiktok_user_id', tiktokUser.open_id)
      .maybeSingle();

    let userId = existing?.id as string | undefined;
    if (!userId) {
      const created = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: {
          full_name: displayName,
          avatar_url: tiktokUser.avatar_url ?? null,
          tiktok_user_id: tiktokUser.open_id,
          tiktok_username: displayName,
        },
      });
      if (created.error) {
        const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
        if (created.error.message.includes('already') && listed.data.users.length) {
          // Fall through to generateLink on the synthetic email.
        } else {
          return json({ error: created.error.message }, 400);
        }
      } else {
        userId = created.data.user?.id;
      }
    }

    if (userId) {
      await admin.from('profiles').upsert({
        id: userId,
        full_name: displayName,
        email,
        avatar_url: tiktokUser.avatar_url ?? null,
        tiktok_user_id: tiktokUser.open_id,
        tiktok_username: displayName,
      });
    }

    const link = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
    });
    if (link.error) return json({ error: link.error.message }, 400);

    const hashed = link.data.properties.hashed_token;
    const verified = await admin.auth.verifyOtp({
      type: 'email',
      token_hash: hashed,
    });
    if (verified.error || !verified.data.session) {
      return json({ error: verified.error?.message ?? 'Could not create a TikTok session' }, 400);
    }

    return json({
      access_token: verified.data.session.access_token,
      refresh_token: verified.data.session.refresh_token,
    });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : 'TikTok OAuth failed';
    return json({ error: message }, 500);
  }
});
