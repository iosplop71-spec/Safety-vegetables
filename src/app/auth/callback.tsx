import * as Linking from 'expo-linking';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../../components/AppText';
import { resolveAuthReturnTo } from '../../lib/authReturn';
import { href } from '../../lib/nav';
import { parseAuthParams } from '../../lib/supabase';
import { authError, useAuth } from '../../store/AuthContext';
import { theme } from '../../theme';

export default function AuthCallbackScreen() {
  const { handleAuthUrl, session, loading, recoveringPassword } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [fromRecoveryLink, setFromRecoveryLink] = useState(false);

  useEffect(() => {
    const consume = (url: string | null) => {
      if (!url) return;
      if (parseAuthParams(url).type === 'recovery') setFromRecoveryLink(true);
      void handleAuthUrl(url).catch((caught) => setError(authError(caught)));
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      consume(window.location.href);
    }

    void Linking.getInitialURL().then(consume);
    const sub = Linking.addEventListener('url', ({ url }) => consume(url));
    return () => sub.remove();
  }, [handleAuthUrl]);

  if (recoveringPassword || fromRecoveryLink) return <Redirect href={href('/auth/reset-password')} />;
  if (session) return <Redirect href={resolveAuthReturnTo()} />;

  return (
    <View style={styles.root}>
      {loading || !error ? <ActivityIndicator color={theme.brand} /> : null}
      <Text style={styles.copy}>{error ?? 'Finishing sign-in…'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  copy: {
    fontFamily: theme.font.regular,
    color: theme.text,
    textAlign: 'center',
  },
});
