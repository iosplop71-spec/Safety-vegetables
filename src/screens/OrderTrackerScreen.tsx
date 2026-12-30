import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { href } from '../lib/nav';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocationPicker } from '../components/LocationPicker';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { PaymentBadge, StatusTimeline } from '../components/StatusTimeline';
import { getProductImage } from '../data/productImages';
import { fill, localizeCaught } from '../lib/i18n';
import { useLanguage } from '../store/LanguageContext';
import { paymentLabel, useShop } from '../store/ShopContext';
import { theme } from '../theme';
import { formatRiel, formatUnit } from '../utils/format';

export default function OrderTrackerScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Array.isArray(id) ? id[0] : id ?? '';
  const { locale, t } = useLanguage();
  const { getOrder, refreshOrders, cancelOrder, reorder } = useShop();
  const [busy, setBusy] = useState(false);
  const order = getOrder(orderId);

  useEffect(() => {
    void refreshOrders();
  }, [orderId, refreshOrders]);

  if (!order) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('orders')} onBack={() => router.dismissTo('/orders')} />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>{t('orderNotFound')}</Text>
          <Text style={styles.missingCopy}>{t('orderNotFoundHint')}</Text>
        </View>
      </View>
    );
  }

  const recipient = order.delivery.deliverToSomeoneElse
    ? order.delivery.recipientName
    : order.delivery.recipientName || t('you');
  const speed =
    order.speedTier === 'saver'
      ? t('speedSaver')
      : order.speedTier === 'priority'
        ? t('speedPriority')
        : t('speedStandard');
  const liveCopy =
    order.status === 'cancelled'
      ? null
      : order.status === 'delivered'
        ? t('liveComplete')
        : order.driverId
          ? t('liveDriver')
          : t('livePending');

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('orderStatus')} subtitle={order.publicId} onBack={() => router.dismissTo('/orders')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StatusTimeline order={order} />

        <View style={styles.card}>
          <Text style={styles.heading}>{t('deliverySummary')}</Text>
          <Row label={t('recipient')} value={recipient} />
          <Row label={t('phone')} value={order.delivery.recipientPhone} />
          <Row label={t('address')} value={order.delivery.address} />
          <LocationPicker pin={order.delivery.pin} editable={false} />
          {order.delivery.instructions ? <Row label={t('note')} value={order.delivery.instructions} /> : null}
          <Row label={t('speed')} value={speed} />
          <Row label={t('payment')} value={paymentLabel(order.paymentMethod, locale)} />
          <View style={styles.payRow}>
            <Text style={styles.label}>{t('paymentStatus')}</Text>
            <PaymentBadge status={order.paymentStatus} />
          </View>
          {order.paymentMethod === 'khqr' ? (
            <Text style={styles.payHint}>
              {order.paymentStatus === 'paid' ? t('abaPaidHint') : t('abaPendingHint')}
            </Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>{t('items')}</Text>
          {order.items.map((item) => (
            <View key={item.id} style={styles.item}>
              <Image source={getProductImage(item.imageFile)} style={styles.thumb} contentFit="cover" />
              <View style={styles.itemCopy}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.quantity}× {item.name}
                </Text>
                <Text style={styles.itemMeta}>
                  {formatRiel(item.unitPriceRiel)} {formatUnit(item.unit)}
                  {item.selectedOptions.length
                    ? ` · ${item.selectedOptions.map((option) => option.optionName).join(', ')}`
                    : ''}
                </Text>
              </View>
              <Text style={styles.itemTotal}>{formatRiel(item.unitPriceRiel * item.quantity)}</Text>
            </View>
          ))}
          {order.discountRiel > 0 ? (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('promo')} {order.promoCode ?? ''}</Text>
              <Text style={styles.totalValue}>−{formatRiel(order.discountRiel)}</Text>
            </View>
          ) : null}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('total')}</Text>
            <Text style={styles.totalValue}>{formatRiel(order.totalRiel)}</Text>
          </View>
        </View>

        {liveCopy ? <Text style={order.status === 'delivered' ? styles.done : styles.live}>{liveCopy}</Text> : null}

        {order.status === 'pending' ? (
          <PrimaryButton
            label={t('cancelOrder')}
            loading={busy}
            onPress={() => {
              Alert.alert(t('alertCancelTitle'), t('alertCancelBody'), [
                { text: t('alertKeepOrder'), style: 'cancel' },
                {
                  text: t('alertYesCancel'),
                  style: 'destructive',
                  onPress: () => {
                    setBusy(true);
                    void cancelOrder(order.id)
                      .catch((caught) =>
                        Alert.alert(t('alertCouldNotCancel'), localizeCaught(locale, caught, 'alertCouldNotCancel')),
                      )
                      .finally(() => setBusy(false));
                  },
                },
              ]);
            }}
          />
        ) : null}
        <PrimaryButton
          label={t('reorderItems')}
          loading={busy}
          onPress={() => {
            setBusy(true);
            void reorder(order.id)
              .then((result) => {
                const extra = result.skipped ? fill(t('alertReorderSkipped'), { count: result.skipped }) : '';
                Alert.alert(t('alertAddedCart'), fill(t('alertReorderAdded'), { count: result.added, extra }));
                router.push(href('/(tabs)/cart'));
              })
              .catch((caught) =>
                Alert.alert(t('alertCouldNotReorder'), localizeCaught(locale, caught, 'alertCouldNotReorder')),
              )
              .finally(() => setBusy(false));
          }}
        />
      </ScrollView>
      <View style={{ height: Math.max(insets.bottom, 8) }} />
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
  },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 10,
  },
  heading: {
    fontFamily: theme.font.serif,
    fontSize: 18,
    color: theme.brand,
  },
  row: {
    gap: 2,
  },
  label: {
    fontFamily: theme.font.medium,
    fontSize: 12,
    color: theme.muted,
  },
  value: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    color: theme.text,
    lineHeight: 20,
  },
  payRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  payHint: {
    fontFamily: theme.font.regular,
    fontSize: 13,
    color: theme.muted,
    lineHeight: 18,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: theme.soft,
  },
  itemCopy: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    fontFamily: theme.font.semibold,
    fontSize: 14,
    color: theme.text,
  },
  itemMeta: {
    marginTop: 2,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  itemTotal: {
    fontFamily: theme.font.bold,
    fontSize: 13,
    color: theme.text,
  },
  totalRow: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: theme.font.medium,
    color: theme.muted,
  },
  totalValue: {
    fontFamily: theme.font.bold,
    fontSize: 18,
    color: theme.brand,
  },
  done: {
    textAlign: 'center',
    fontFamily: theme.font.medium,
    color: theme.brand,
  },
  live: {
    textAlign: 'center',
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 6,
  },
  missingTitle: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
  },
  missingCopy: {
    fontFamily: theme.font.regular,
    color: theme.muted,
    textAlign: 'center',
  },
});
