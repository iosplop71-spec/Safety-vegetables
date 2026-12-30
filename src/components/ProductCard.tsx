import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { getProductImage } from '../data/productImages';
import { pairNames, tx, type AppLocale } from '../lib/i18n';
import { softShadow, theme } from '../theme';
import type { Product } from '../types';
import { formatRiel, formatUnit } from '../utils/format';

const FALLBACK: Record<string, string> = {
  vegetables: '🥬',
  fruit: '🍉',
  rice: '🍚',
  eggs: '🥚',
  noodles: '🍜',
  sauces: '🍶',
  meat: '🍗',
  pantry: '🛒',
};

type Props = {
  product: Product;
  wished: boolean;
  quantity: number;
  locale: AppLocale;
  onToggleWish: (id: string) => void;
  onAdd: (id: string) => void;
  onPress?: (id: string) => void;
};

export const ProductCard = memo(function ProductCard({
  product,
  wished,
  quantity,
  locale,
  onToggleWish,
  onAdd,
  onPress,
}: Props) {
  const label = pairNames(locale, product.name, product.nameKm);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [product.id]);

  return (
    <View style={styles.shadow}>
      <Pressable
        onPress={() => onPress?.(product.id)}
        style={styles.card}
        testID={`product-${product.id}`}
        accessibilityRole="button"
        accessibilityLabel={product.name}
      >
        <View style={styles.imageWrap}>
          {failed ? (
            <View style={styles.fallback}>
              <Text style={styles.fallbackEmoji}>{FALLBACK[product.category] ?? '🛒'}</Text>
            </View>
          ) : (
            <Image
              source={getProductImage(product.imageFile)}
              style={styles.image}
              contentFit="cover"
              recyclingKey={product.id}
              cachePolicy="memory-disk"
              transition={0}
              onError={() => setFailed(true)}
            />
          )}
          {!product.inStock ? (
            <View style={styles.soldOut}>
              <Text style={styles.soldOutText}>{tx(locale, 'soldOut')}</Text>
            </View>
          ) : null}
          <Pressable
            onPress={(event) => {
              event.stopPropagation?.();
              onToggleWish(product.id);
            }}
            style={[styles.heart, wished && styles.heartOn]}
            accessibilityRole="button"
            accessibilityLabel={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
            hitSlop={8}
          >
            <Ionicons name={wished ? 'heart' : 'heart-outline'} size={16} color={theme.brand} />
          </Pressable>
        </View>

        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={locale === 'km' ? 3 : 2}>
            {label.primary}
          </Text>
          {label.secondary ? (
            <Text style={styles.km} numberOfLines={2}>
              {label.secondary}
            </Text>
          ) : null}

          <View style={styles.priceRow}>
            <View style={styles.priceWrap}>
              <Text style={styles.price}>
                {formatRiel(product.priceRiel)}
              </Text>
              <Text style={styles.unit}>
                {formatUnit(product.unit)}
              </Text>
            </View>
            <Pressable
              onPress={(event) => {
                event.stopPropagation?.();
                onAdd(product.id);
              }}
              disabled={!product.inStock}
              accessibilityRole="button"
              accessibilityState={{ disabled: !product.inStock }}
              accessibilityLabel={`Add ${product.name} to basket`}
              testID={`add-${product.id}`}
              style={({ pressed }) => [
                styles.plus,
                !product.inStock && styles.plusDisabled,
                pressed && product.inStock && styles.plusPressed,
              ]}
            >
              <Ionicons name="add" size={22} color={theme.white} />
            </Pressable>
          </View>
          {quantity > 0 ? (
            <Text style={styles.note} numberOfLines={1}>
              {tx(locale, 'inBasket')} · {quantity}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  shadow: {
    flex: 1,
    minWidth: 0,
    borderRadius: theme.radius.card,
    ...softShadow('card'),
  },
  card: {
    flex: 1,
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1.15,
    backgroundColor: theme.soft,
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackEmoji: {
    fontSize: 40,
  },
  soldOut: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(27, 36, 32, 0.82)',
    borderRadius: theme.radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  soldOutText: {
    color: theme.white,
    fontFamily: theme.font.medium,
    fontSize: 10,
  },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...softShadow('float'),
  },
  heartOn: {
    backgroundColor: '#F3F8F4',
  },
  body: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 2,
  },
  title: {
    fontFamily: theme.font.bold,
    fontSize: 14,
    lineHeight: 18,
    color: theme.text,
  },
  km: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#5E6B64',
  },
  priceRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
  },
  priceWrap: {
    flex: 1,
    minWidth: 0,
  },
  price: {
    fontFamily: theme.font.bold,
    fontSize: 15,
    lineHeight: 20,
    color: theme.text,
  },
  unit: {
    marginTop: 1,
    fontFamily: theme.font.regular,
    fontSize: 11,
    lineHeight: 14,
    color: theme.muted,
  },
  plus: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.brand,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    cursor: 'pointer',
  },
  plusDisabled: {
    backgroundColor: '#C5CDC8',
  },
  plusPressed: {
    transform: [{ scale: 0.94 }],
    backgroundColor: theme.brandPressed,
  },
  note: {
    marginTop: 4,
    fontFamily: theme.font.medium,
    fontSize: 11,
    lineHeight: 14,
    color: theme.brand,
  },
});
