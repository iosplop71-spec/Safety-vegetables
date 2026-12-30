import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './env';
import { sessionStore } from './sessionStore';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env in the repo root (see SETUP-SUPABASE.md), then run npx expo start -c.',
    );
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: sessionStore,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: Platform.OS === 'web',
        flowType: 'pkce',
      },
    });
  }
  return client;
}

export function getAuthRedirectUri(): string {
  return Linking.createURL('auth/callback');
}

export function parseAuthParams(url: string): {
  access_token?: string;
  refresh_token?: string;
  code?: string;
  type?: string;
  error_description?: string;
} {
  const fromQuery = Linking.parse(url).queryParams ?? {};
  const hash = url.includes('#') ? url.slice(url.indexOf('#') + 1) : '';
  const fromHash = Object.fromEntries(new URLSearchParams(hash).entries());
  const pick = (key: string) => {
    const value = fromHash[key] ?? fromQuery[key];
    return typeof value === 'string' ? value : undefined;
  };
  return {
    access_token: pick('access_token'),
    refresh_token: pick('refresh_token'),
    code: pick('code'),
    type: pick('type'),
    error_description: pick('error_description') ?? pick('error'),
  };
}
