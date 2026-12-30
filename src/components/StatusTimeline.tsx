import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import type { CopyKey } from '../lib/i18n';
import { useLanguage } from '../store/LanguageContext';
import type { Order, OrderStatus, PaymentStatus } from '../types';
import { theme } from '../theme';
import { formatClock, STATUS_FLOW } from '../utils/delivery';

type Props = {
  order: Order;
};

const STATUS_KEYS: Record<OrderStatus, { title: CopyKey; detail: CopyKey; badge: CopyKey }> = {
  pending: { title: 'statusPendingTitle', detail: 'statusPendingDetail', badge: 'statusPendingBadge' },
  preparing: { title: 'statusPreparingTitle', detail: 'statusPreparingDetail', badge: 'statusPreparingBadge' },
  out_for_delivery: { title: 'statusOutTitle', detail: 'statusOutDetail', badge: 'statusOutBadge' },
  delivered: { title: 'statusDeliveredTitle', detail: 'statusDeliveredDetail', badge: 'statusDeliveredBadge' },
  cancelled: { title: 'statusCancelledTitle', detail: 'statusCancelledDetail', badge: 'statusCancelledBadge' },
};

export function StatusTimeline({ order }: Props) {
  const { t } = useLanguage();

  if (order.status === 'cancelled') {
    const event = order.timeline.find((item) => item.status === 'cancelled');
    return (
      <View style={styles.card}>
        <Text style={styles.heading}>{t('deliveryStatus')}</Text>
        <Text style={styles.cancelledTitle}>{t('statusCancelledTitle')}</Text>
        <Text style={styles.detail}>{t('statusCancelledDetail')}</Text>
        {event ? <Text style={styles.time}>{formatClock(event.at)}</Text> : null}
      </View>
    );
  }

  const currentIndex = STATUS_FLOW.indexOf(order.status);

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{t('deliveryStatus')}</Text>
      {STATUS_FLOW.map((status, index) => {
        const event = order.timeline.find((item) => item.status === status);
        const done = index <= currentIndex;
        const current = index === currentIndex;
        const copy = STATUS_KEYS[status];
        return (
          <View key={status} style={styles.step}>
            <View style={styles.rail}>
              <View style={[styles.dot, done && styles.dotOn, current && styles.dotNow]} />
              {index < STATUS_FLOW.length - 1 ? (
                <View style={[styles.line, index < currentIndex && styles.lineOn]} />
              ) : null}
            </View>
            <View style={styles.body}>
              <Text style={[styles.title, done && styles.titleOn]}>{t(copy.title)}</Text>
              {current ? <Text style={styles.detail}>{t(copy.detail)}</Text> : null}
              {event ? <Text style={styles.time}>{formatClock(event.at)}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useLanguage();
  const done = status === 'delivered';
  const cancelled = status === 'cancelled';
  return (
    <View style={[styles.badge, done && styles.badgeDone, cancelled && styles.badgeCancelled]}>
      <Text style={[styles.badgeText, done && styles.badgeTextDone, cancelled && styles.badgeTextCancelled]}>
        {t(STATUS_KEYS[status].badge)}
      </Text>
    </View>
  );
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const { t } = useLanguage();
  const paid = status === 'paid';
  const failed = status === 'failed';
  const label = paid ? t('payPaid') : failed ? t('payFailed') : t('payPending');
  return (
    <View style={[styles.badge, paid && styles.badgePaid, failed && styles.badgeCancelled]}>
      <Text style={[styles.badgeText, paid && styles.badgeTextPaid, failed && styles.badgeTextCancelled]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
  },
  heading: {
    fontFamily: theme.font.serif,
    fontSize: 18,
    color: theme.brand,
    marginBottom: 14,
  },
  step: {
    flexDirection: 'row',
    minHeight: 56,
  },
  rail: {
    width: 22,
    alignItems: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#C5CDC8',
    backgroundColor: theme.white,
  },
  dotOn: {
    borderColor: theme.brand,
    backgroundColor: theme.brand,
  },
  dotNow: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#8FB89A',
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: theme.border,
    marginVertical: 4,
  },
  lineOn: {
    backgroundColor: theme.brand,
  },
  body: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 14,
  },
  title: {
    fontFamily: theme.font.semibold,
    fontSize: 15,
    color: theme.muted,
  },
  titleOn: {
    color: theme.text,
  },
  detail: {
    marginTop: 2,
    fontFamily: theme.font.regular,
    fontSize: 13,
    color: theme.muted,
  },
  time: {
    marginTop: 4,
    fontFamily: theme.font.medium,
    fontSize: 12,
    color: theme.brand,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.soft,
  },
  badgeDone: {
    backgroundColor: theme.brand,
  },
  badgePaid: {
    backgroundColor: '#1F6B45',
  },
  badgeText: {
    fontFamily: theme.font.semibold,
    fontSize: 11,
    color: theme.brand,
  },
  badgeTextDone: {
    color: theme.white,
  },
  badgeTextPaid: {
    color: theme.white,
  },
  badgeCancelled: {
    backgroundColor: '#F4E4E4',
  },
  badgeTextCancelled: {
    color: '#B45353',
  },
  cancelledTitle: {
    fontFamily: theme.font.semibold,
    fontSize: 16,
    color: '#B45353',
  },
});
