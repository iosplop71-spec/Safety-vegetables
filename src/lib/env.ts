// Expo inlines EXPO_PUBLIC_* from a project-root `.env` (not `.env.example`).
// Access must stay as process.env.EXPO_PUBLIC_NAME — bracket/destructure forms are not inlined.
export const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
export const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
export const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() ?? '';
export const facebookAppId = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID?.trim() ?? '';
export const tiktokClientKey = process.env.EXPO_PUBLIC_TIKTOK_CLIENT_KEY?.trim() ?? '';

function isClientApiKey(key: string): boolean {
  if (key.length < 20) return false;
  if (key.includes('your_supabase') || key.includes('YOUR_')) return false;
  // New dashboard publishable keys, or legacy anon JWT (eyJ…).
  return key.startsWith('sb_publishable_') || key.startsWith('eyJ');
}

export function isSupabaseConfigured(): boolean {
  return (
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('YOUR_PROJECT') &&
    isClientApiKey(supabaseAnonKey)
  );
}
