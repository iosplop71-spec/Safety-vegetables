import { useCallback, useMemo } from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, View, type ListRenderItem } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ProductCard } from '../components/ProductCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { href } from '../lib/nav';
import { useCatalogLayout } from '../lib/layout';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { shopError, useShop } from '../store/ShopContext';
import { theme } from '../theme';
import type { Product } from '../types';

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const { columns, gutter } = useCatalogLayout();
  const { session } = useAuth();
  const { locale, t } = useLanguage();
  const { products, wishlistIds, isWished, getQuantity, toggleWishlist, addToCart, productHasOptions } = useShop();

  const wished = useMemo(
    () => products.filter((product) => wishlistIds.includes(product.id)),
    [products, wishlistIds],
  );

  const data = useMemo<(Product | null)[]>(() => {
    const remainder = wished.length % columns;
    if (remainder === 0) return wished;
    return [...wished, ...Array<Product | null>(columns - remainder).fill(null)];
  }, [columns, wished]);

  const onToggleWish = useCallback(
    (id: string) => {
      if (!session) {
        router.push(href('/(auth)'));
        return;
      }
      void toggleWishlist(id).catch((caught) => {
        Alert.alert(t('alertCouldNotWishlist'), shopError(caught));
      });
    },
    [session, t, toggleWishlist],
  );

  const onAdd = useCallback(
    (id: string) => {
      if (productHasOptions(id)) {
        router.push(href(`/product/${id}`));
        return;
      }
      void addToCart(id).catch((caught) => {
        Alert.alert(t('alertCouldNotAdd'), shopError(caught));
      });
    },
    [addToCart, productHasOptions, t],
  );

  const onOpen = useCallback((id: string) => {
    router.push(href(`/product/${id}`));
  }, []);

  const renderItem: ListRenderItem<Product | null> = useCallback(
    ({ item }) => {
      if (!item) return <View style={styles.spacer} />;
      return (
        <ProductCard
          product={item}
          wished={isWished(item.id)}
          quantity={getQuantity(item.id)}
          locale={locale}
          onToggleWish={onToggleWish}
          onAdd={onAdd}
          onPress={onOpen}
        />
      );
    },
    [getQuantity, isWished, locale, onAdd, onOpen, onToggleWish],
  );

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('wishlist')} subtitle={locale === 'km' ? 'Wishlist' : 'បញ្ជីចំណូលចិត្ត'} />
      {!session ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('wishlistSignIn')}</Text>
          <Pressable onPress={() => router.push(href('/(auth)'))} style={styles.shopBtn}>
            <Text style={styles.shopText}>{t('signIn')}</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={data}
          key={`wish-${columns}`}
          keyExtractor={(item, index) => item?.id ?? `spacer-${index}`}
          renderItem={renderItem}
          numColumns={columns}
          contentContainerStyle={[
            styles.listContent,
            { paddingHorizontal: gutter, paddingBottom: Math.max(insets.bottom, 16) },
            wished.length === 0 && styles.emptyGrow,
          ]}
          columnWrapperStyle={styles.column}
          extraData={`${wishlistIds.join('|')}-${locale}`}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{t('wishlistEmpty')}</Text>
              <Pressable onPress={() => router.navigate('/')} style={styles.shopBtn}>
                <Text style={styles.shopText}>{t('continueShopping')}</Text>
              </Pressable>
            </View>
          }
          removeClippedSubviews={Platform.OS !== 'web'}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
  },
  listContent: {
    paddingTop: 8,
  },
  column: {
    gap: 10,
    marginBottom: 12,
    alignItems: 'stretch',
  },
  spacer: {
    flex: 1,
    minWidth: 0,
  },
  emptyGrow: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
    textAlign: 'center',
  },
  shopBtn: {
    backgroundColor: theme.brand,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  shopText: {
    color: theme.white,
    fontFamily: theme.font.bold,
  },
});
