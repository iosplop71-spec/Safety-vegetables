import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { setAuthReturnTo } from '../lib/authReturn';
import { href } from '../lib/nav';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { OrderSummaryCard } from '../components/OrderSummaryCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { QtyStepper } from '../components/QtyStepper';
import { ScreenHeader } from '../components/ScreenHeader';
import { getProductImage } from '../data/productImages';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { useShop } from '../store/ShopContext';
import { theme } from '../theme';
import { quoteOrderTotal } from '../utils/delivery';
import { formatRiel, formatUnit } from '../utils/format';

export default function CartScreen() {
  const { session } = useAuth();
  const { t, names } = useLanguage();
  const { cart, setQuantity, removeFromCart, subtotalRiel } = useShop();
  const quote = quoteOrderTotal(subtotalRiel);

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('yourCart')} showBack={false} />
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('cartEmpty')}</Text>
          <Text style={styles.emptyKm}>{t('cartEmptyHint')}</Text>
          <Pressable onPress={() => router.navigate('/')} style={styles.shopBtn}>
            <Text style={styles.shopText}>{t('continueShopping')}</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {cart.map((item) => {
              const label = names(item.name, item.nameKm);
              return (
              <View key={item.id} style={styles.line} testID={`cart-${item.id}`}>
                <Image source={getProductImage(item.imageFile)} style={styles.thumb} contentFit="cover" />
                <View style={styles.lineBody}>
                  <Text style={styles.name} numberOfLines={2}>
                    {label.primary}
                  </Text>
                  {label.secondary ? (
                  <Text style={styles.km} numberOfLines={1}>
                    {label.secondary}
                  </Text>
                  ) : null}
                  <Text style={styles.price}>
                    {formatRiel(item.unitPriceRiel)} {formatUnit(item.unit)}
                  </Text>
                  {item.selectedOptions.length ? (
                    <Text style={styles.opts} numberOfLines={2}>
                      {item.selectedOptions.map((option) => option.optionName).join(' · ')}
                    </Text>
                  ) : null}
                  {item.note ? (
                    <Text style={styles.opts} numberOfLines={1}>
                      {t('note')}: {item.note}
                    </Text>
                  ) : null}
                  <View style={styles.lineActions}>
                    <QtyStepper
                      value={item.quantity}
                      onChange={(qty) => void setQuantity(item.id, qty)}
                      accessibilityName={item.name}
                    />
                    <Pressable
                      onPress={() => void removeFromCart(item.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${item.name}`}
                      hitSlop={12}
                      style={styles.remove}
                    >
                      <Ionicons name="trash-outline" size={18} color="#B45353" />
                    </Pressable>
                  </View>
                </View>
              </View>
              );
            })}
            <OrderSummaryCard
              subtotalRiel={subtotalRiel}
              deliveryFeeRiel={quote.deliveryFee}
              distanceLabel={`${quote.distanceKm} km from store`}
            />
            <Text style={styles.hint}>
              Estimated from the default drop-off. Confirm your pin at checkout to update the fee.
            </Text>
          </ScrollView>
          <View style={styles.footer}>
            <PrimaryButton
              label={session ? t('proceedCheckout') : t('signInToCheckout')}
              onPress={() => {
                if (session) {
                  router.push(href('/checkout'));
                  return;
                }
                setAuthReturnTo('/checkout');
                router.push(href('/(auth)'));
              }}
              testID="proceed-checkout"
            />
          </View>
        </>
      )}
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
    paddingBottom: 28,
    gap: 12,
  },
  line: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 10,
  },
  thumb: {
    width: 84,
    height: 84,
    borderRadius: 12,
    backgroundColor: theme.soft,
  },
  lineBody: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: theme.font.bold,
    fontSize: 14,
    color: theme.text,
  },
  km: {
    marginTop: 2,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  price: {
    marginTop: 4,
    fontFamily: theme.font.medium,
    fontSize: 13,
    color: theme.text,
  },
  opts: {
    marginTop: 2,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  lineActions: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  remove: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
    paddingHorizontal: 4,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: theme.cream,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 6,
  },
  emptyTitle: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
  },
  emptyKm: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    color: theme.muted,
  },
  shopBtn: {
    marginTop: 12,
    backgroundColor: theme.brand,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  shopText: {
    color: theme.white,
    fontFamily: theme.font.bold,
  },
});
