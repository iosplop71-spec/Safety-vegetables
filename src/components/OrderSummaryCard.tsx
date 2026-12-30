import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';
import { formatRiel } from '../utils/format';

type Props = {
  subtotalRiel: number;
  deliveryFeeRiel: number;
  distanceLabel?: string;
  discountRiel?: number;
  promoCode?: string | null;
  speedLabel?: string;
};

export function OrderSummaryCard({
  subtotalRiel,
  deliveryFeeRiel,
  distanceLabel,
  discountRiel = 0,
  promoCode,
  speedLabel,
}: Props) {
  const { t } = useLanguage();
  const total = Number((subtotalRiel + deliveryFeeRiel - discountRiel).toFixed(2));
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{t('orderSummary')}</Text>
      <Row label={t('subtotal')} value={formatRiel(subtotalRiel)} />
      <Row
        label={distanceLabel ? `${t('delivery')} (${distanceLabel})` : t('deliveryFee')}
        value={formatRiel(deliveryFeeRiel)}
      />
      {speedLabel ? <Row label={t('speed')} value={speedLabel} /> : null}
      {discountRiel > 0 ? (
        <Row label={promoCode ? `${t('promo')} ${promoCode}` : t('promo')} value={`−${formatRiel(discountRiel)}`} />
      ) : null}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>{t('total')}</Text>
        <Text style={styles.totalValue}>{formatRiel(total)}</Text>
      </View>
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
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    color: theme.muted,
    flex: 1,
  },
  value: {
    fontFamily: theme.font.semibold,
    fontSize: 14,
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
    fontSize: 15,
    color: theme.muted,
  },
  totalValue: {
    fontFamily: theme.font.bold,
    fontSize: 18,
    color: theme.brand,
  },
});
