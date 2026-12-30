import { router } from 'expo-router';
import { href } from '../lib/nav';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardForm } from '../components/KeyboardForm';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { localizeCaught } from '../lib/i18n';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';

export default function ResetPasswordScreen() {
  const insets = useSafeAreaInsets();
  const { locale, t } = useLanguage();
  const { session, updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = Boolean(session);

  const onSave = async () => {
    if (password.trim().length < 6) {
      setError(t('passwordTooShort'));
      return;
    }
    if (password !== confirm) {
      setError(t('passwordsMismatch'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await updatePassword(password);
      router.replace(href('/(tabs)'));
    } catch (caught) {
      setError(localizeCaught(locale, caught, 'alertAuthFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('newPassword')} subtitle={t('password')} onBack={() => router.replace(href('/(auth)'))} />
      <KeyboardForm contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 28) }]}>
        {ready ? (
          <>
            <Text style={styles.copy}>{t('chooseNewPassword')}</Text>
            <Field label={t('newPassword')} value={password} onChange={setPassword} />
            <Field label={t('confirmPassword')} value={confirm} onChange={setConfirm} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton label={t('savePassword')} onPress={() => void onSave()} loading={busy} />
          </>
        ) : (
          <>
            <Text style={styles.copy}>{t('resetLinkHelp')}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton label={t('backToSignIn')} onPress={() => router.replace(href('/(auth)'))} />
          </>
        )}
      </KeyboardForm>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="••••••••"
        placeholderTextColor="#8A938C"
        style={styles.input}
        secureTextEntry
        autoComplete="password"
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.cream },
  content: { padding: 16, gap: 12 },
  copy: { fontFamily: theme.font.regular, fontSize: 14, color: theme.text, lineHeight: 20 },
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
});
