import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { href } from '../lib/nav';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardForm } from '../components/KeyboardForm';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { localizeCaught } from '../lib/i18n';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { session, profile, updateProfile, signOut, isShopStaff } = useAuth();
  const { locale, t } = useLanguage();
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFullName(profile?.fullName ?? '');
      setPhone(profile?.phone ?? '');
    }, 0);
    return () => clearTimeout(timer);
  }, [profile?.fullName, profile?.phone]);

  if (!session) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('profile')} subtitle={t('account')} />
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('signInProfile')}</Text>
          <Pressable onPress={() => router.push(href('/(auth)'))} style={styles.shopBtn}>
            <Text style={styles.shopText}>{t('signIn')}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push(href('/about'))}
            style={[styles.rowBtn, styles.emptyRow]}
            accessibilityRole="button"
          >
            <Ionicons name="leaf-outline" size={20} color={theme.brand} />
            <Text style={styles.rowText}>{t('ourStory')}</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.muted} />
          </Pressable>
        </View>
      </View>
    );
  }

  const onSave = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await updateProfile({ fullName, phone });
      setMessage(t('profileSaved'));
    } catch (caught) {
      setError(localizeCaught(locale, caught, 'alertAuthFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('profile')} subtitle={t('account')} />
      <KeyboardForm contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 28) }]}>
        <View style={styles.avatarCard}>
          {profile?.avatarUrl ? (
            <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} contentFit="cover" />
          ) : (
            <View style={styles.avatarFallback}>
              <Ionicons name="person" size={32} color={theme.brand} />
            </View>
          )}
          <View style={styles.avatarCopy}>
            <Text style={styles.email}>{profile?.email || session.user.email || t('signedIn')}</Text>
            <Text style={styles.hint}>
              {profile?.avatarUrl ? t('photoFromProvider') : t('namePhoneSaved')}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Field label={t('fullName')} value={fullName} onChange={setFullName} placeholder={t('namePlaceholder')} />
          <Field
            label={t('phone')}
            value={phone}
            onChange={setPhone}
            placeholder={t('phonePlaceholder')}
            keyboardType="phone-pad"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <PrimaryButton label={t('saveProfile')} onPress={() => void onSave()} loading={busy} />
        </View>

        <Pressable
          onPress={() => router.push(href('/about'))}
          style={styles.rowBtn}
          accessibilityRole="button"
        >
          <Ionicons name="leaf-outline" size={20} color={theme.brand} />
          <Text style={styles.rowText}>{t('ourStory')}</Text>
          <Ionicons name="chevron-forward" size={16} color={theme.muted} />
        </Pressable>

        <Pressable
          onPress={() => router.push(href('/addresses'))}
          style={styles.rowBtn}
          accessibilityRole="button"
        >
          <Ionicons name="location-outline" size={20} color={theme.brand} />
          <Text style={styles.rowText}>{t('addresses')}</Text>
          <Ionicons name="chevron-forward" size={16} color={theme.muted} />
        </Pressable>

        {isShopStaff ? (
          <Pressable
            onPress={() => router.push(href('/shop-payments'))}
            style={styles.rowBtn}
            accessibilityRole="button"
            testID="shop-payments"
          >
            <Ionicons name="cash-outline" size={20} color={theme.brand} />
            <Text style={styles.rowText}>{t('confirmAba')}</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.muted} />
          </Pressable>
        ) : null}

        <Pressable
          onPress={() =>
            void signOut()
              .then(() => router.replace(href('/(tabs)')))
              .catch((caught) => setError(localizeCaught(locale, caught, 'alertAuthFailed')))
          }
          style={styles.signOut}
        >
          <Text style={styles.signOutText}>{t('signOut')}</Text>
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  keyboardType?: 'phone-pad';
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
        autoCapitalize={keyboardType === 'phone-pad' ? 'none' : 'words'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.cream },
  content: { padding: 16, gap: 12 },
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
  },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.soft },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCopy: { flex: 1, minWidth: 0 },
  email: { fontFamily: theme.font.semibold, fontSize: 15, color: theme.text },
  hint: { marginTop: 4, fontFamily: theme.font.regular, fontSize: 12, color: theme.muted, lineHeight: 16 },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 12,
  },
  field: { gap: 6 },
  fieldLabel: { fontFamily: theme.font.medium, fontSize: 13, color: theme.muted },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.cream,
    paddingHorizontal: 12,
    fontFamily: theme.font.regular,
    fontSize: 15,
    color: theme.text,
  },
  error: { fontFamily: theme.font.medium, color: '#B45353' },
  message: { fontFamily: theme.font.medium, color: theme.brand },
  rowBtn: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
  },
  rowText: { flex: 1, fontFamily: theme.font.semibold, fontSize: 15, color: theme.text },
  signOut: { alignItems: 'center', paddingVertical: 12, minHeight: 44, justifyContent: 'center' },
  signOutText: { fontFamily: theme.font.semibold, color: '#B45353' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  emptyRow: { alignSelf: 'stretch' },
  emptyTitle: { fontFamily: theme.font.serif, fontSize: 20, color: theme.brand, textAlign: 'center' },
  shopBtn: { backgroundColor: theme.brand, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10 },
  shopText: { color: theme.white, fontFamily: theme.font.bold },
});
