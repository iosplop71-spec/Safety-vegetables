import { router } from 'expo-router';
import { href } from '../lib/nav';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { PaymentBadge, StatusBadge } from '../components/StatusTimeline';
import { localizeCaught } from '../lib/i18n';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { paymentLabel, useShop } from '../store/ShopContext';
import { theme } from '../theme';
import { formatDay } from '../utils/delivery';
import { formatRiel } from '../utils/format';

export default function ShopPaymentsScreen() {
  const { session, isShopStaff } = useAuth();
  const { locale, t } = useLanguage();
  const { abaPayments, confirmOrderPaid, refreshAbaPayments } = useShop();
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (isShopStaff) void refreshAbaPayments();
  }, [isShopStaff, refreshAbaPayments]);

  const pending = useMemo(
    () => abaPayments.filter((order) => order.paymentStatus !== 'paid'),
    [abaPayments],
  );
  const paid = useMemo(
    () => abaPayments.filter((order) => order.paymentStatus === 'paid').slice(0, 12),
    [abaPayments],
  );

  const onConfirm = (orderId: string) => {
    setBusyId(orderId);
    void confirmOrderPaid(orderId)
      .catch((caught) => {
        Alert.alert(t('confirmPaidFailed'), localizeCaught(locale, caught, 'confirmPaidFailed'));
      })
      .finally(() => setBusyId(null));
  };

  if (!session) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('shopPaymentsTitle')} subtitle={t('shopPaymentsSubtitle')} />
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('signInShopPay')}</Text>
          <Pressable onPress={() => router.push(href('/(auth)'))} style={styles.shopBtn}>
            <Text style={styles.shopText}>{t('signIn')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!isShopStaff) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('shopPaymentsTitle')} subtitle={t('shopPaymentsSubtitle')} />
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('notShopStaff')}</Text>
          <Text style={styles.emptyHint}>{t('confirmAbaHint')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('shopPaymentsTitle')} subtitle={t('shopPaymentsSubtitle')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {pending.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{t('emptyAbaQueue')}</Text>
            <Text style={styles.emptyHint}>{t('emptyAbaQueueHint')}</Text>
          </View>
        ) : (
          pending.map((order) => (
            <View key={order.id} style={styles.card} testID={`aba-${order.id}`}>
              <Pressable onPress={() => router.push(`/order/${order.id}`)} style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <View>
                    <Text style={styles.id}>{order.publicId}</Text>
                    <Text style={styles.date}>{formatDay(order.createdAt)}</Text>
                  </View>
                  <View style={styles.badges}>
                    <StatusBadge status={order.status} />
                    <PaymentBadge status={order.paymentStatus} />
                  </View>
                </View>
                <Text style={styles.meta}>
                  {order.delivery.recipientName} · {order.delivery.recipientPhone}
                </Text>
                <Text style={styles.meta} numberOfLines={2}>
                  {order.delivery.address}
                </Text>
                <View style={styles.cardBottom}>
                  <Text style={styles.pay}>{paymentLabel(order.paymentMethod, locale)}</Text>
                  <Text style={styles.total}>{formatRiel(order.totalRiel)}</Text>
                </View>
              </Pressable>
              <PrimaryButton
                label={busyId === order.id ? t('markingPaid') : t('markPaid')}
                loading={busyId === order.id}
                onPress={() => onConfirm(order.id)}
                testID={`mark-paid-${order.id}`}
              />
            </View>
          ))
        )}

        {paid.length > 0 ? (
          <>
            <Text style={styles.section}>{t('recentPaid')}</Text>
            {paid.map((order) => (
              <Pressable
                key={order.id}
                onPress={() => router.push(`/order/${order.id}`)}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <View>
                    <Text style={styles.id}>{order.publicId}</Text>
                    <Text style={styles.date}>{formatDay(order.createdAt)}</Text>
                  </View>
                  <PaymentBadge status={order.paymentStatus} />
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.pay}>{order.delivery.recipientName}</Text>
                  <Text style={styles.total}>{formatRiel(order.totalRiel)}</Text>
                </View>
              </Pressable>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.cream },
  content: { padding: 16, gap: 12, paddingBottom: 28 },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 10,
  },
  cardBody: { gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' },
  id: { fontFamily: theme.font.bold, fontSize: 16, color: theme.brand },
  date: { fontFamily: theme.font.regular, fontSize: 12, color: theme.muted, marginTop: 2 },
  meta: { fontFamily: theme.font.regular, fontSize: 13, color: theme.text },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  pay: { fontFamily: theme.font.medium, fontSize: 13, color: theme.muted, flex: 1 },
  total: { fontFamily: theme.font.bold, fontSize: 16, color: theme.brand },
  section: { fontFamily: theme.font.semibold, fontSize: 14, color: theme.muted, marginTop: 8 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  emptyCard: { padding: 24, gap: 8 },
  emptyTitle: { fontFamily: theme.font.serif, fontSize: 20, color: theme.brand, textAlign: 'center' },
  emptyHint: { fontFamily: theme.font.regular, fontSize: 14, color: theme.muted, textAlign: 'center' },
  shopBtn: { backgroundColor: theme.brand, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10 },
  shopText: { color: theme.white, fontFamily: theme.font.bold },
});
