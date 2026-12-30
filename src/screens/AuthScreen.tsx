import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardForm } from '../components/KeyboardForm';
import { PrimaryButton } from '../components/PrimaryButton';
import { clearAuthReturnTo, resolveAuthReturnTo } from '../lib/authReturn';
import { isCopyKey, localizeCaught, type CopyKey } from '../lib/i18n';
import { href } from '../lib/nav';
import { getAuthRedirectUri } from '../lib/supabase';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';

type Mode = 'signin' | 'signup' | 'forgot';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { locale, t } = useLanguage();
  const {
    configured,
    loading,
    session,
    recoveringPassword,
    signInEmail,
    signUpEmail,
    resendSignupEmail,
    sendPasswordReset,
    signInGoogle,
    signInFacebook,
  } = useAuth();

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!loading && recoveringPassword) {
    return <Redirect href={href('/auth/reset-password')} />;
  }
  if (!loading && session) {
    return <Redirect href={resolveAuthReturnTo()} />;
  }

  const run = async (action: () => Promise<void | CopyKey>) => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const result = await action();
      if (isCopyKey(result)) setMessage(t(result));
    } catch (caught) {
      setError(localizeCaught(locale, caught, 'alertAuthFailed'));
    } finally {
      setBusy(false);
    }
  };

  const resetCopy = (): CopyKey => {
    if (Platform.OS === 'web') return 'resetEmailWeb';
    const uri = getAuthRedirectUri();
    if (uri.startsWith('exp://') || uri.startsWith('http://') || uri.startsWith('https://')) {
      return 'resetEmailExpo';
    }
    return 'resetEmailPhone';
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) }]}>
      <KeyboardForm contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 36) }]}>
          <Image source={require('../../assets/brand-icon.jpg')} style={styles.logo} contentFit="contain" />
          <Text style={styles.title}>{t('authTitle')}</Text>
          <Text style={styles.km}>{t('authTagline')}</Text>

          {!configured ? <Text style={styles.error}>{t('supabaseMissing')}</Text> : null}

          {mode === 'forgot' ? (
            <>
              <Field label={t('email')} value={email} onChange={setEmail} placeholder={t('emailPlaceholder')} keyboardType="email-address" />
              <PrimaryButton
                label={t('sendResetLink')}
                loading={busy}
                disabled={!configured}
                onPress={() =>
                  run(async () => {
                    await sendPasswordReset(email);
                    return resetCopy();
                  })
                }
              />
            </>
          ) : (
            <>
              {mode === 'signup' ? (
                <Field label={t('fullName')} value={fullName} onChange={setFullName} placeholder={t('namePlaceholder')} />
              ) : null}
              <Field
                label={t('email')}
                value={email}
                onChange={setEmail}
                placeholder={t('emailPlaceholder')}
                keyboardType="email-address"
                autoComplete="email"
              />
              <Field
                label={t('password')}
                value={password}
                onChange={setPassword}
                placeholder={t('passwordPlaceholder')}
                secure
              />
              <PrimaryButton
                label={mode === 'signup' ? t('createAccount') : t('signIn')}
                loading={busy}
                disabled={!configured}
                onPress={() =>
                  run(async () => {
                    if (mode === 'signup') return signUpEmail(email, password, fullName);
                    await signInEmail(email, password);
                  })
                }
              />
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}

          {mode === 'signup' ? (
            <Pressable
              onPress={() =>
                run(async () => {
                  return resendSignupEmail(email);
                })
              }
              disabled={!configured || busy}
              style={styles.linkHit}
            >
              <Text style={styles.link}>{t('resendEmail')}</Text>
            </Pressable>
          ) : null}

          <View style={styles.links}>
            {mode !== 'signin' ? (
              <Link label={t('signInWithEmail')} onPress={() => setMode('signin')} />
            ) : (
              <Link label={t('createAnAccount')} onPress={() => setMode('signup')} />
            )}
            <Link label={t('forgotPassword')} onPress={() => setMode('forgot')} />
          </View>

          <Text style={styles.or}>{t('orContinue')}</Text>
          <View style={styles.social}>
            <Social icon="logo-google" label={t('google')} onPress={() => run(signInGoogle)} disabled={!configured || busy} />
            <Social icon="logo-facebook" label={t('facebook')} onPress={() => run(signInFacebook)} disabled={!configured || busy} />
          </View>

          <Pressable
            onPress={() => {
              clearAuthReturnTo();
              router.replace('/(tabs)');
            }}
            style={styles.skip}
          >
            <Text style={styles.skipText}>{t('browseShop')}</Text>
          </Pressable>
      </KeyboardForm>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  secure,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  keyboardType?: 'email-address' | 'default';
  secure?: boolean;
  autoComplete?: 'email' | 'password' | 'name';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#8A938C"
        style={styles.input}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={secure}
        autoComplete={autoComplete}
      />
    </View>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.linkHit} hitSlop={8}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

function Social({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.socialBtn, disabled && styles.socialOff]}>
      <Ionicons name={icon} size={18} color={theme.brand} />
      <Text style={styles.socialText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.cream },
  content: { padding: 20, gap: 12, alignItems: 'stretch' },
  logo: { width: 120, height: 96, alignSelf: 'center' },
  title: { fontFamily: theme.font.serif, fontSize: 28, color: theme.brand, textAlign: 'center' },
  km: { fontFamily: theme.font.regular, fontSize: 14, color: theme.muted, textAlign: 'center', marginTop: -6 },
  field: { gap: 6 },
  fieldLabel: { fontFamily: theme.font.medium, fontSize: 13, color: theme.muted },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.white,
    paddingHorizontal: 12,
    fontFamily: theme.font.regular,
    fontSize: 15,
    color: theme.text,
  },
  error: { fontFamily: theme.font.medium, fontSize: 13, color: '#B45353' },
  message: { fontFamily: theme.font.medium, fontSize: 13, color: theme.brand },
  links: { gap: 4, alignItems: 'center', marginTop: 4 },
  linkHit: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: theme.font.semibold, fontSize: 14, color: theme.brand },
  or: { textAlign: 'center', fontFamily: theme.font.regular, color: theme.muted, marginTop: 8 },
  social: { gap: 8 },
  socialBtn: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  socialOff: { opacity: 0.5 },
  socialText: { fontFamily: theme.font.semibold, color: theme.text },
  skip: { alignItems: 'center', paddingVertical: 12, minHeight: 44 },
  skipText: { fontFamily: theme.font.medium, color: theme.muted, fontSize: 13 },
});
