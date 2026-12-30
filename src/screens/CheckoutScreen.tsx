import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardForm } from '../components/KeyboardForm';
import { LocationPicker } from '../components/LocationPicker';
import { OrderSummaryCard } from '../components/OrderSummaryCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { clearAuthReturnTo, setAuthReturnTo } from '../lib/authReturn';
import { fill } from '../lib/i18n';
import { href } from '../lib/nav';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { shopError, useShop } from '../store/ShopContext';
import { useNetwork } from '../store/NetworkContext';
import { theme } from '../theme';
import type { DeliveryPin, PaymentMethod, SpeedTier } from '../types';
import { DEFAULT_CHECKOUT_PIN, SPEED_TIERS, isUsablePin, quoteOrderTotal } from '../utils/delivery';
import { formatRiel } from '../utils/format';

const PHONE = /^[0-9+\s-]{8,}$/;

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { session, profile } = useAuth();
  const { t } = useLanguage();
  const { isOffline } = useNetwork();
  const { cart, subtotalRiel, placeOrder, defaultAddress, addresses, lookupPromo } = useShop();
  const [someoneElse, setSomeoneElse] = useState(false);
  const [addressDraft, setAddressDraft] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState<DeliveryPin | null>(null);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [instructions, setInstructions] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cod');
  const [speedTier, setSpeedTier] = useState<SpeedTier>('standard');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountRiel: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearAuthReturnTo();
  }, []);

  const address = addressDraft ?? defaultAddress?.address ?? '';
  const pin = pinDraft ?? defaultAddress?.pin ?? DEFAULT_CHECKOUT_PIN;
  const buyerPhone = phoneDraft ?? profile?.phone ?? '';
  const setAddress = (value: string) => setAddressDraft(value);
  const setPin = (value: DeliveryPin) => setPinDraft(value);
  const setBuyerPhone = (value: string) => setPhoneDraft(value);

  const quote = quoteOrderTotal(subtotalRiel, pin, {
    speedTier,
    discountRiel: appliedPromo?.discountRiel ?? 0,
  });

  const onPinChange = (next: DeliveryPin, meta?: { address?: string }) => {
    setPin(next);
    if (meta?.address) setAddress(meta.address);
  };

  const validationError = useMemo(() => {
    if (!address.trim()) return t('alertNeedAddress');
    if (!isUsablePin(pin)) return t('alertNeedPin');
    if (someoneElse) {
      if (!recipientName.trim()) return t('alertNeedRecipientName');
      if (!PHONE.test(recipientPhone.trim())) return t('alertNeedRecipientPhone');
      if (!instructions.trim()) return t('alertNeedLandmark');
    } else if (!PHONE.test(buyerPhone.trim())) {
      return t('alertNeedBuyerPhone');
    }
    return null;
  }, [address, buyerPhone, instructions, pin, recipientName, recipientPhone, someoneElse, t]);

  const onApplyPromo = async () => {
    setError(null);
    try {
      const result = await lookupPromo(promoInput, subtotalRiel);
      setAppliedPromo({ code: result.promo.code, discountRiel: result.discountRiel });
    } catch (caught) {
      setAppliedPromo(null);
      setError(shopError(caught));
    }
  };

  const onPlace = () => {
    if (isOffline) {
      setError(`${t('offlineTitle')} — ${t('offlineBody')}`);
      return;
    }
    const message = validationError;
    if (message) {
      setError(message);
      return;
    }
    if (cart.length === 0) {
      setError(t('alertCartEmpty'));
      return;
    }
    if (!session) {
      setAuthReturnTo('/checkout');
      router.push(href('/(auth)'));
      return;
    }
    setError(null);
    setSubmitting(true);
    void (async () => {
      try {
        const order = await placeOrder({
          paymentMethod: payment,
          speedTier,
          promoCode: appliedPromo?.code ?? null,
          delivery: {
            deliverToSomeoneElse: someoneElse,
            address: address.trim(),
            pin,
            recipientName: someoneElse ? recipientName.trim() : (profile?.fullName || 'You'),
            recipientPhone: (someoneElse ? recipientPhone : buyerPhone).trim(),
            instructions: instructions.trim(),
          },
        });
        router.replace(`/order/${order.id}`);
      } catch (caught) {
        setError(shopError(caught));
        setSubmitting(false);
      }
    })();
  };

  if (cart.length === 0 && !submitting) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('checkout')} subtitle={t('checkoutSubtitle')} />
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('nothingCheckout')}</Text>
          <Pressable onPress={() => router.navigate('/')} style={styles.shopBtn}>
            <Text style={styles.shopText}>{t('backToShop')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('checkout')} subtitle={t('checkoutSubtitle')} />
      <KeyboardForm
        contentContainerStyle={styles.content}
        footer={
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <PrimaryButton
              label={`${t('placeOrder')} · ${formatRiel(quote.total)}`}
              onPress={onPlace}
              loading={submitting}
              disabled={isOffline}
              testID="place-order"
            />
          </View>
        }
      >
          <View style={styles.card}>
            <Text style={styles.heading}>{t('deliveryDestination')}</Text>
            {addresses.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.addrRow}>
                {addresses.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setAddress(item.address);
                      setPin(item.pin);
                    }}
                    style={[styles.addrChip, item.address === address && styles.addrChipOn]}
                  >
                    <Text style={styles.addrChipText}>{item.label}</Text>
                  </Pressable>
                ))}
                <Pressable onPress={() => router.push(href('/addresses'))} style={styles.addrChip}>
                  <Text style={styles.addrChipText}>{t('manageAddresses')}</Text>
                </Pressable>
              </ScrollView>
            ) : (
              <Pressable onPress={() => router.push(href(session ? '/addresses' : '/(auth)'))}>
                <Text style={styles.payHint}>{t('saveAddressNext')}</Text>
              </Pressable>
            )}
            <View style={styles.toggleRow}>
              <View style={styles.toggleCopy}>
                <Text style={styles.toggleTitle}>{t('deliverSomeoneElse')}</Text>
                <Text style={styles.toggleHint}>{t('deliverSomeoneElseHint')}</Text>
              </View>
              <Switch
                value={someoneElse}
                onValueChange={setSomeoneElse}
                trackColor={{ false: '#D5DDD7', true: '#8FB89A' }}
                thumbColor={someoneElse ? theme.brand : '#f4f4f4'}
                accessibilityLabel={t('deliverSomeoneElse')}
              />
            </View>

            <Field
              label={t('address')}
              value={address}
              onChange={setAddress}
              placeholder={t('streetPlaceholder')}
              testID="address-input"
            />

            <LocationPicker pin={pin} onChange={onPinChange} />

            {someoneElse ? (
              <>
                <Field
                  label={t('recipientName')}
                  value={recipientName}
                  onChange={setRecipientName}
                  placeholder={t('recipientNamePlaceholder')}
                  testID="recipient-name"
                />
                <Field
                  label={t('recipientPhone')}
                  value={recipientPhone}
                  onChange={setRecipientPhone}
                  placeholder={t('phonePlaceholder')}
                  keyboardType="phone-pad"
                  testID="recipient-phone"
                />
                <Field
                  label={t('deliveryInstructions')}
                  value={instructions}
                  onChange={setInstructions}
                  placeholder={t('deliveryInstructionsPlaceholder')}
                  multiline
                  testID="instructions"
                />
              </>
            ) : (
              <>
                <Field
                  label={t('yourPhone')}
                  value={buyerPhone}
                  onChange={setBuyerPhone}
                  placeholder={t('phonePlaceholder')}
                  keyboardType="phone-pad"
                  testID="buyer-phone"
                />
                <Field
                  label={t('driverNote')}
                  value={instructions}
                  onChange={setInstructions}
                  placeholder={t('driverNotePlaceholder')}
                  multiline
                />
              </>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>{t('deliverySpeed')}</Text>
            {SPEED_TIERS.map((tier) => (
              <PayCard
                key={tier.id}
                selected={speedTier === tier.id}
                title={tier.id === 'saver' ? t('speedSaver') : tier.id === 'priority' ? t('speedPriority') : t('speedStandard')}
                detail={
                  tier.id === 'saver'
                    ? t('speedSaverHint')
                    : tier.id === 'priority'
                      ? t('speedPriorityHint')
                      : t('speedStandardHint')
                }
                icon={tier.id === 'priority' ? 'flash-outline' : tier.id === 'saver' ? 'leaf-outline' : 'bicycle-outline'}
                onPress={() => setSpeedTier(tier.id)}
              />
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>{t('promo')}</Text>
            <Field label={t('promoCode')} value={promoInput} onChange={setPromoInput} placeholder="KSV10" />
            <Pressable onPress={() => void onApplyPromo()} style={styles.promoBtn}>
              <Text style={styles.promoText}>{t('applyPromo')}</Text>
            </Pressable>
            {appliedPromo ? (
              <Text style={styles.payHint}>
                {appliedPromo.code} {t('promoSaves')} {formatRiel(appliedPromo.discountRiel)}
              </Text>
            ) : (
              <Text style={styles.payHint}>{t('promoHint')}</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>{t('payment')}</Text>
            <PayCard
              selected={payment === 'khqr'}
              title={t('prepaid')}
              detail={t('prepaidDetail')}
              icon="qr-code-outline"
              onPress={() => setPayment('khqr')}
            />
            <PayCard
              selected={payment === 'cod'}
              title={t('cashOnDelivery')}
              detail={t('cashOnDeliveryDetail')}
              icon="cash-outline"
              onPress={() => setPayment('cod')}
            />
            {payment === 'khqr' ? (
              <View style={styles.khqrBox} testID="khqr-manual">
                <Image
                  source={require('../../assets/aba-khqr.jpg')}
                  style={styles.khqrImage}
                  contentFit="contain"
                  accessibilityLabel="ABA KHQR"
                />
                <Text style={styles.khqrAmount}>
                  {fill(t('khqrPayAmount'), { amount: formatRiel(quote.total) })}
                </Text>
                <Text style={styles.payHint}>
                  {fill(t('khqrZeroHint'), { amount: formatRiel(quote.total) })}
                </Text>
                <Text style={styles.payHint}>{t('khqrPendingHint')}</Text>
              </View>
            ) : null}
          </View>

          <OrderSummaryCard
            subtotalRiel={subtotalRiel}
            deliveryFeeRiel={quote.deliveryFee}
            distanceLabel={`${quote.distanceKm} ${t('kmFromStore')}`}
            discountRiel={quote.discountRiel}
            promoCode={appliedPromo?.code}
            speedLabel={
              speedTier === 'saver'
                ? t('speedSaver')
                : speedTier === 'priority'
                  ? t('speedPriority')
                  : t('speedStandard')
            }
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
      </KeyboardForm>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  keyboardType,
  testID,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'phone-pad' | 'default';
  testID?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#8A938C"
        style={[styles.input, multiline && styles.textarea]}
        multiline={multiline}
        keyboardType={keyboardType}
        testID={testID}
      />
    </View>
  );
}

function PayCard({
  selected,
  title,
  detail,
  icon,
  onPress,
}: {
  selected: boolean;
  title: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.payCard, selected && styles.payCardOn]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
      <Ionicons name={icon} size={20} color={theme.brand} />
      <View style={styles.payCopy}>
        <Text style={styles.payTitle}>{title}</Text>
        <Text style={styles.payDetail}>{detail}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 12,
  },
  heading: {
    fontFamily: theme.font.serif,
    fontSize: 18,
    color: theme.brand,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  toggleCopy: {
    flex: 1,
  },
  toggleTitle: {
    fontFamily: theme.font.semibold,
    fontSize: 15,
    color: theme.text,
  },
  toggleHint: {
    marginTop: 2,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: theme.font.medium,
    fontSize: 13,
    color: theme.muted,
  },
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
  textarea: {
    minHeight: 88,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  payCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    minHeight: 44,
    padding: 12,
    backgroundColor: theme.cream,
  },
  payCardOn: {
    borderColor: theme.brand,
    backgroundColor: theme.soft,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C5CDC8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: theme.brand,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.brand,
  },
  payCopy: {
    flex: 1,
  },
  payTitle: {
    fontFamily: theme.font.semibold,
    fontSize: 15,
    color: theme.text,
  },
  payDetail: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  payHint: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  khqrBox: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  khqrImage: {
    width: 220,
    height: 280,
    backgroundColor: theme.cream,
    borderRadius: 12,
  },
  khqrAmount: {
    fontFamily: theme.font.bold,
    fontSize: 16,
    color: theme.brand,
    textAlign: 'center',
  },
  promoBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.soft,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  promoText: {
    fontFamily: theme.font.semibold,
    color: theme.brand,
    fontSize: 13,
  },
  addrRow: { gap: 8, paddingVertical: 2 },
  addrChip: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: theme.cream,
  },
  addrChipOn: { borderColor: theme.brand, backgroundColor: theme.soft },
  addrChipText: { fontFamily: theme.font.semibold, fontSize: 13, color: theme.brand },
  error: {
    fontFamily: theme.font.medium,
    fontSize: 13,
    color: '#B45353',
    paddingHorizontal: 4,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    backgroundColor: theme.cream,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontFamily: theme.font.serif,
    fontSize: 20,
    color: theme.brand,
  },
  shopBtn: {
    backgroundColor: theme.brand,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  shopText: {
    color: theme.white,
    fontFamily: theme.font.bold,
  },
});
