import type { Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { googleWebClientId, isSupabaseConfigured, tiktokClientKey } from '../lib/env';
import { errorMessage } from '../lib/errors';
import { CopyError, type CopyKey } from '../lib/i18n';
import { mapProfile } from '../lib/mappers';
import { looksLikePhone, toE164 } from '../lib/phone';
import { getAuthRedirectUri, getSupabase, parseAuthParams } from '../lib/supabase';
import type { Profile } from '../types';

WebBrowser.maybeCompleteAuthSession();

function isExistingEmailSignup(error: { message?: string; code?: string } | null, user: User | null): boolean {
  if (error) {
    const code = (error.code ?? '').toLowerCase();
    const message = (error.message ?? '').toLowerCase();
    if (code === 'user_already_exists' || code === 'email_exists') return true;
    if (message.includes('already registered') || message.includes('already exists') || message.includes('user already')) {
      return true;
    }
  }
  return Boolean(user && Array.isArray(user.identities) && user.identities.length === 0);
}

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  recoveringPassword: boolean;
  isShopStaff: boolean;
  signUpEmail: (email: string, password: string, fullName: string) => Promise<CopyKey>;
  resendSignupEmail: (email: string) => Promise<CopyKey>;
  signInEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<string>;
  verifyPhoneOtp: (phone: string, token: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signInFacebook: () => Promise<void>;
  signInTikTok: () => Promise<void>;
  handleAuthUrl: (url: string) => Promise<void>;
  updateProfile: (patch: { fullName?: string; phone?: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function upsertProfile(user: User): Promise<Profile | null> {
  const supabase = getSupabase();
  const fullName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name) ||
    '';
  const avatar =
    (typeof user.user_metadata?.avatar_url === 'string' && user.user_metadata.avatar_url) ||
    (typeof user.user_metadata?.picture === 'string' && user.user_metadata.picture) ||
    null;
  const tiktokId =
    typeof user.user_metadata?.tiktok_user_id === 'string' ? user.user_metadata.tiktok_user_id : null;
  const tiktokUsername =
    typeof user.user_metadata?.tiktok_username === 'string' ? user.user_metadata.tiktok_username : null;

  const { error } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      full_name: fullName,
      email: user.email ?? null,
      phone: user.phone ?? null,
      avatar_url: avatar,
      tiktok_user_id: tiktokId,
      tiktok_username: tiktokUsername,
    },
    { onConflict: 'id' },
  );
  if (error) throw error;

  const { data, error: readError } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (readError) throw readError;
  return data ? mapProfile(data as Record<string, unknown>) : null;
}

async function completeOAuth(url: string): Promise<{ type?: string }> {
  const supabase = getSupabase();
  const params = parseAuthParams(url);
  if (params.error_description) throw new Error(params.error_description);
  if (params.access_token && params.refresh_token) {
    const { error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error) throw error;
    return { type: params.type };
  }
  if (params.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error) throw error;
  }
  return { type: params.type };
}

async function openProvider(provider: 'google' | 'facebook'): Promise<void> {
  const supabase = getSupabase();
  const redirectTo = getAuthRedirectUri();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      // Web must stay in this tab so the PKCE code verifier in localStorage survives the callback.
      skipBrowserRedirect: Platform.OS !== 'web',
      queryParams: provider === 'google' && googleWebClientId ? { client_id: googleWebClientId } : undefined,
    },
  });
  if (error) throw error;
  if (Platform.OS === 'web') return;
  if (!data.url) throw new Error(`No ${provider} redirect URL from Supabase.`);
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success' || !('url' in result) || !result.url) {
    if (result.type === 'cancel' || result.type === 'dismiss') return;
    throw new Error(`${provider} sign-in did not complete.`);
  }
  await completeOAuth(result.url);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recoveringPassword, setRecoveringPassword] = useState(false);
  const [shopStaffUserId, setShopStaffUserId] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!configured) return;
    const supabase = getSupabase();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setProfile(null);
      return;
    }
    setProfile(await upsertProfile(data.user));
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabase();
    let active = true;
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        setSession(data.session);
        if (data.session?.user) {
          try {
            setProfile(await upsertProfile(data.session.user));
          } catch {
            setProfile(null);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setRecoveringPassword(true);
      if (event === 'SIGNED_OUT') setRecoveringPassword(false);
      if (next?.user) {
        void upsertProfile(next.user)
          .then(setProfile)
          .catch(() => setProfile(null));
      } else {
        setProfile(null);
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    if (!configured || !session?.user.id) return;
    const userId = session.user.id;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await getSupabase()
          .from('shop_staff')
          .select('active')
          .eq('user_id', userId)
          .maybeSingle();
        if (!active) return;
        setShopStaffUserId(!error && data?.active ? userId : null);
      } catch {
        if (active) setShopStaffUserId(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [configured, session?.user.id]);

  const isShopStaff = Boolean(session?.user.id) && shopStaffUserId === session?.user.id;

  const signUpEmail = useCallback(async (email: string, password: string, fullName: string): Promise<CopyKey> => {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: getAuthRedirectUri(),
        data: { full_name: fullName.trim() },
      },
    });
    if (isExistingEmailSignup(error, data?.user ?? null)) {
      throw new CopyError('emailExists');
    }
    if (error) throw error;
    if (data.session) return 'signedInOk';
    return 'checkEmail';
  }, []);

  const resendSignupEmail = useCallback(async (email: string): Promise<CopyKey> => {
    const trimmed = email.trim();
    if (!trimmed) throw new CopyError('alertNeedEmail');
    const supabase = getSupabase();
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: trimmed,
      options: { emailRedirectTo: getAuthRedirectUri() },
    });
    if (error) throw error;
    return 'confirmationResent';
  }, []);

  const signInEmail = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getAuthRedirectUri(),
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const next = password.trim();
    if (next.length < 6) throw new CopyError('passwordTooShort');
    const supabase = getSupabase();
    const { error } = await supabase.auth.updateUser({ password: next });
    if (error) throw error;
    setRecoveringPassword(false);
  }, []);

  const sendPhoneOtp = useCallback(async (phone: string) => {
    if (!looksLikePhone(phone)) throw new Error('Enter a valid phone number.');
    const e164 = toE164(phone);
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOtp({ phone: e164 });
    if (error) throw error;
    return e164;
  }, []);

  const verifyPhoneOtp = useCallback(async (phone: string, token: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.auth.verifyOtp({
      phone: toE164(phone),
      token: token.trim(),
      type: 'sms',
    });
    if (error) throw error;
  }, []);

  const signInGoogle = useCallback(async () => {
    await openProvider('google');
  }, []);

  const signInFacebook = useCallback(async () => {
    await openProvider('facebook');
  }, []);

  const signInTikTok = useCallback(async () => {
    if (!tiktokClientKey) {
      throw new Error('TikTok is not configured. Set EXPO_PUBLIC_TIKTOK_CLIENT_KEY and deploy tiktok-oauth.');
    }
    const redirectUri = getAuthRedirectUri();
    const state = `${Date.now()}`;
    const authUrl =
      `https://www.tiktok.com/v2/auth/authorize/?client_key=${encodeURIComponent(tiktokClientKey)}` +
      `&scope=user.info.basic&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${encodeURIComponent(state)}`;
    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
    if (result.type !== 'success' || !('url' in result) || !result.url) {
      if (result.type === 'cancel' || result.type === 'dismiss') return;
      throw new Error('TikTok sign-in did not complete.');
    }
    const params = parseAuthParams(result.url);
    if (!params.code) throw new Error('TikTok did not return an authorization code.');
    const supabase = getSupabase();
    const { data, error } = await supabase.functions.invoke('tiktok-oauth', {
      body: { code: params.code, redirectUri },
    });
    if (error) throw error;
    const payload = data as { access_token?: string; refresh_token?: string; error?: string };
    if (payload?.error) throw new Error(payload.error);
    if (!payload?.access_token || !payload?.refresh_token) {
      throw new Error('TikTok sign-in did not return a session.');
    }
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: payload.access_token,
      refresh_token: payload.refresh_token,
    });
    if (sessionError) throw sessionError;
  }, []);

  const handleAuthUrl = useCallback(async (url: string) => {
    const result = await completeOAuth(url);
    if (result.type === 'recovery') setRecoveringPassword(true);
  }, []);

  const updateProfile = useCallback(
    async (patch: { fullName?: string; phone?: string }) => {
      if (!session?.user) throw new Error('Sign in first.');
      if (patch.phone !== undefined && patch.phone.trim() && !looksLikePhone(patch.phone)) {
        throw new Error('Enter a valid phone number.');
      }
      const nextPhone =
        patch.phone === undefined ? undefined : patch.phone.trim() ? toE164(patch.phone) : null;
      const supabase = getSupabase();
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: patch.fullName !== undefined ? patch.fullName.trim() : undefined,
          phone: nextPhone,
        })
        .eq('id', session.user.id);
      if (error) throw error;
      await refreshProfile();
    },
    [refreshProfile, session],
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
    setShopStaffUserId(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      session,
      user: session?.user ?? null,
      profile,
      recoveringPassword,
      isShopStaff,
      signUpEmail,
      resendSignupEmail,
      signInEmail,
      sendPasswordReset,
      updatePassword,
      sendPhoneOtp,
      verifyPhoneOtp,
      signInGoogle,
      signInFacebook,
      signInTikTok,
      handleAuthUrl,
      updateProfile,
      refreshProfile,
      signOut,
    }),
    [
      configured,
      handleAuthUrl,
      isShopStaff,
      loading,
      profile,
      recoveringPassword,
      resendSignupEmail,
      refreshProfile,
      sendPasswordReset,
      sendPhoneOtp,
      session,
      signInEmail,
      signInFacebook,
      signInGoogle,
      signInTikTok,
      signOut,
      signUpEmail,
      updatePassword,
      updateProfile,
      verifyPhoneOtp,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function authError(caught: unknown): string {
  return errorMessage(caught, 'Could not sign in.');
}
