import { router } from 'expo-router';
import { href } from '../lib/nav';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PaymentBadge, StatusBadge } from '../components/StatusTimeline';
import { fill, localizeCaught } from '../lib/i18n';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { paymentLabel, paymentStatusLabel, useShop } from '../store/ShopContext';
import { theme } from '../theme';
import { formatDay } from '../utils/delivery';
import { formatRiel } from '../utils/format';

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { locale, t } = useLanguage();
  const { orders, cancelOrder, reorder } = useShop();
  const [busyId, setBusyId] = useState<string | null>(null);

  const onCancel = (orderId: string) => {
    Alert.alert(t('alertCancelTitle'), t('alertCancelBody'), [
      { text: t('alertKeepOrder'), style: 'cancel' },
      {
        text: t('alertYesCancel'),
        style: 'destructive',
        onPress: () => {
          setBusyId(orderId);
          void cancelOrder(orderId)
            .catch((caught) =>
              Alert.alert(t('alertCouldNotCancel'), localizeCaught(locale, caught, 'alertCouldNotCancel')),
            )
            .finally(() => setBusyId(null));
        },
      },
    ]);
  };

  const onReorder = (orderId: string) => {
    setBusyId(orderId);
    void reorder(orderId)
      .then((result) => {
        const extra = result.skipped ? fill(t('alertReorderSkipped'), { count: result.skipped }) : '';
        Alert.alert(t('alertAddedCart'), fill(t('alertReorderAdded'), { count: result.added, extra }));
        router.push(href('/(tabs)/cart'));
      })
      .catch((caught) => Alert.alert(t('alertCouldNotReorder'), localizeCaught(locale, caught, 'alertCouldNotReorder')))
      .finally(() => setBusyId(null));
  };

  return (
    <View style={styles.root}>
      <View style={[styles.top, { paddingTop: Math.max(insets.top, 16) }]}>
        <Text style={styles.title}>{t('orders')}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {orders.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{session ? t('noOrders') : t('signInOrders')}</Text>
            <Text style={styles.emptyKm}>{session ? t('placeOrderHint') : t('signInOrdersHint')}</Text>
            {!session ? (
              <Pressable onPress={() => router.push(href('/(auth)'))} style={styles.shopBtn}>
                <Text style={styles.shopText}>{t('signIn')}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.card} testID={`order-${order.id}`}>
              <Pressable
                onPress={() => router.push(`/order/${order.id}`)}
                style={({ pressed }) => [styles.cardBody, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`Order ${order.publicId}`}
              >
                <View style={styles.cardTop}>
                  <View>
                    <Text style={styles.id}>{order.publicId}</Text>
                    <Text style={styles.date}>{formatDay(order.createdAt)}</Text>
                  </View>
                  <View style={styles.badges}>
                    <StatusBadge status={order.status} />
                    {order.paymentMethod === 'khqr' ? <PaymentBadge status={order.paymentStatus} /> : null}
                  </View>
                </View>
                <Text style={styles.items} numberOfLines={2}>
                  {order.items.map((item) => `${item.quantity}× ${item.name}`).join(' · ')}
                </Text>
                <View style={styles.cardBottom}>
                  <Text style={styles.pay}>
                    {paymentLabel(order.paymentMethod, locale)}
                    {order.paymentMethod === 'khqr' ? ` · ${paymentStatusLabel(order.paymentStatus, locale)}` : ''}
                  </Text>
                  <Text style={styles.total}>{formatRiel(order.totalRiel)}</Text>
                </View>
              </Pressable>
              <View style={styles.actions}>
                {order.status === 'pending' ? (
                  <Pressable
                    onPress={() => onCancel(order.id)}
                    disabled={busyId === order.id}
                    style={styles.actionHit}
                    accessibilityRole="button"
                    accessibilityLabel={`Cancel order ${order.publicId}`}
                  >
                    <Text style={styles.cancelText}>{t('cancel')}</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => onReorder(order.id)}
                  disabled={busyId === order.id}
                  style={styles.actionHit}
                  accessibilityRole="button"
                  accessibilityLabel={`Reorder ${order.publicId}`}
                >
                  <Text style={styles.reorderText}>{t('reorder')}</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
  },
  top: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  title: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
  },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 8,
  },
  cardBody: {
    gap: 8,
  },
  pressed: {
    opacity: 0.85,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    maxWidth: '55%',
  },
  id: {
    fontFamily: theme.font.bold,
    fontSize: 15,
    color: theme.text,
  },
  date: {
    marginTop: 2,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  items: {
    fontFamily: theme.font.regular,
    fontSize: 13,
    color: theme.text,
    lineHeight: 18,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pay: {
    flex: 1,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  total: {
    fontFamily: theme.font.bold,
    fontSize: 16,
    color: theme.brand,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionHit: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  cancelText: {
    fontFamily: theme.font.semibold,
    fontSize: 13,
    color: '#B45353',
  },
  reorderText: {
    fontFamily: theme.font.semibold,
    fontSize: 13,
    color: theme.brand,
  },
  empty: {
    paddingTop: 48,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
  },
  emptyKm: {
    fontFamily: theme.font.regular,
    color: theme.muted,
    textAlign: 'center',
  },
  shopBtn: {
    marginTop: 10,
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
