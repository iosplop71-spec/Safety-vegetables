import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { href } from '../lib/nav';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardForm } from '../components/KeyboardForm';
import { LocationPicker } from '../components/LocationPicker';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { localizeCaught } from '../lib/i18n';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { useShop } from '../store/ShopContext';
import { theme } from '../theme';
import type { DeliveryPin } from '../types';
import { DEFAULT_CHECKOUT_PIN } from '../utils/delivery';

export default function AddressesScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { locale, t } = useLanguage();
  const { addresses, saveAddress, setDefaultAddress, deleteAddress } = useShop();
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [pin, setPin] = useState<DeliveryPin>(DEFAULT_CHECKOUT_PIN);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('addresses')} subtitle={t('addAddress')} />
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('signInHint')}</Text>
          <Pressable onPress={() => router.push(href('/(auth)'))} style={styles.shopBtn}>
            <Text style={styles.shopText}>{t('signIn')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const onSave = async () => {
    if (!address.trim()) {
      setError(t('alertNeedAddress'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveAddress({
        label: label.trim() || t('homeLabel'),
        address: address.trim(),
        pin,
        isDefault: addresses.length === 0,
      });
      setAddress('');
    } catch (caught) {
      setError(localizeCaught(locale, caught, 'alertNeedAddress'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('addresses')} subtitle={t('addAddress')} />
      <KeyboardForm contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        {addresses.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.flex}>
                <Text style={styles.name}>{item.label}</Text>
                <Text style={styles.copy}>{item.address}</Text>
              </View>
              {item.isDefault ? <Text style={styles.badge}>{t('defaultAddress')}</Text> : null}
            </View>
            <View style={styles.actions}>
              {!item.isDefault ? (
                <Pressable onPress={() => void setDefaultAddress(item.id)} style={styles.defaultHit}>
                  <Text style={styles.link}>{t('useAsDefault')}</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => void deleteAddress(item.id)}
                accessibilityLabel={`Remove ${item.label}`}
                hitSlop={8}
                style={styles.remove}
              >
                <Ionicons name="trash-outline" size={18} color="#B45353" />
              </Pressable>
            </View>
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.heading}>{t('addAddress')}</Text>
          <Field label={t('label')} value={label} onChange={setLabel} placeholder={t('labelPlaceholder')} />
          <Field label={t('streetAddress')} value={address} onChange={setAddress} placeholder={t('streetPlaceholder')} />
          <LocationPicker
            pin={pin}
            onChange={(next, meta) => {
              setPin(next);
              if (meta?.address) setAddress(meta.address);
            }}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label={t('saveAddress')} onPress={() => void onSave()} loading={busy} />
        </View>
      </KeyboardForm>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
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
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.cream },
  content: { padding: 16, gap: 12 },
  flex: { flex: 1, minWidth: 0 },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 10,
  },
  cardTop: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  name: { fontFamily: theme.font.bold, fontSize: 15, color: theme.text },
  copy: { fontFamily: theme.font.regular, fontSize: 13, color: theme.text, marginTop: 2 },
  badge: {
    fontFamily: theme.font.semibold,
    fontSize: 11,
    color: theme.brand,
    backgroundColor: theme.soft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  defaultHit: { minHeight: 44, justifyContent: 'center' },
  remove: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  link: { fontFamily: theme.font.semibold, color: theme.brand, fontSize: 13 },
  heading: { fontFamily: theme.font.serif, fontSize: 18, color: theme.brand },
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  emptyTitle: { fontFamily: theme.font.serif, fontSize: 20, color: theme.brand, textAlign: 'center' },
  shopBtn: { backgroundColor: theme.brand, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10 },
  shopText: { color: theme.white, fontFamily: theme.font.bold },
});
