import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useCatalogLayout } from '../lib/layout';
import { href } from '../lib/nav';
import { AppText as Text } from '../components/AppText';
import { BrandHeader } from '../components/BrandHeader';
import { FilterRow, type FilterChip } from '../components/FilterRow';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { shopError, useShop } from '../store/ShopContext';
import { theme } from '../theme';
import type { Product } from '../types';

export default function CatalogScreen() {
  const insets = useSafeAreaInsets();
  const { columns, gutter } = useCatalogLayout();
  const listRef = useRef<FlatList<Product | null>>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [subcategoryId, setSubcategoryId] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const { session } = useAuth();
  const { locale, t, names } = useLanguage();
  const {
    products,
    categories,
    subcategories,
    addToCart,
    getQuantity,
    getCategory,
    getSubcategories,
    productHasOptions,
    refreshCatalog,
    catalogError,
    catalogReady,
    isWished,
    toggleWishlist,
    wishlistIds,
    itemCount,
  } = useShop();

  const categoryChips = useMemo<FilterChip[]>(
    () =>
      categories.map((category) => {
        const label = names(category.name, category.nameKm);
        return {
          id: category.id,
          label: label.primary,
          labelKm: label.secondary,
          icon: category.icon,
        };
      }),
    [categories, names],
  );

  const subcategoryChips = useMemo<FilterChip[]>(
    () =>
      getSubcategories(categoryId).map((subcategory) => {
        const label = names(subcategory.name, subcategory.nameKm);
        return {
          id: subcategory.id,
          label: label.primary,
          labelKm: label.secondary,
        };
      }),
    [categoryId, getSubcategories, names],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const seen = new Set<string>();
    return products.filter((product) => {
      if (seen.has(product.id)) return false;
      if (categoryId !== 'all' && product.category !== categoryId) return false;
      if (subcategoryId !== 'all' && product.subcategory !== subcategoryId) return false;
      if (needle) {
        const category = getCategory(product.category);
        const subcategory = subcategories.find((item) => item.id === product.subcategory);
        const haystack = [
          product.name,
          product.nameKm,
          category?.name,
          category?.nameKm,
          subcategory?.name,
          subcategory?.nameKm,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      seen.add(product.id);
      return true;
    });
  }, [categoryId, getCategory, products, query, subcategoryId, subcategories]);

  const data = useMemo<(Product | null)[]>(() => {
    const remainder = filtered.length % columns;
    if (remainder === 0) return filtered;
    return [...filtered, ...Array<Product | null>(columns - remainder).fill(null)];
  }, [columns, filtered]);

  const searching = query.trim().length > 0;
  const countLabel = searching
    ? `${filtered.length} ${filtered.length === 1 ? t('result') : t('results')}`
    : `${filtered.length} ${filtered.length === 1 ? t('product') : t('products')}`;

  const selectCategory = useCallback((id: string) => {
    setCategoryId(id);
    setSubcategoryId('all');
  }, []);

  const onToggleWish = useCallback(
    (id: string) => {
      if (!session) {
        router.push(href('/(auth)'));
        return;
      }
      void toggleWishlist(id).catch((caught) => {
        console.warn(shopError(caught));
      });
    },
    [session, toggleWishlist],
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

  const onRefresh = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    setRefreshing(true);
    void refreshCatalog().finally(() => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(() => setRefreshing(false), 400);
    });
  }, [refreshCatalog]);

  const clearFilters = useCallback(() => {
    setQuery('');
    setCategoryId('all');
    setSubcategoryId('all');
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
      <View style={[styles.top, { paddingTop: Math.max(insets.top, 12) }]}>
        <BrandHeader />
        <SearchBar value={query} onChange={setQuery} placeholder={t('search')} />
        <FilterRow items={categoryChips} selectedId={categoryId} onSelect={selectCategory} />
        {subcategoryChips.length > 0 ? (
          <FilterRow
            key={categoryId}
            items={subcategoryChips}
            selectedId={subcategoryId}
            onSelect={setSubcategoryId}
          />
        ) : null}
        <Text style={styles.count}>{countLabel}</Text>
      </View>

      <FlatList
        ref={listRef}
        data={data}
        key={`grid-${columns}`}
        keyExtractor={(item, index) => item?.id ?? `spacer-${index}`}
        renderItem={renderItem}
        numColumns={columns}
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: gutter },
          filtered.length === 0 && styles.emptyGrow,
        ]}
        columnWrapperStyle={styles.column}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS !== 'web'}
        windowSize={5}
        maxToRenderPerBatch={6}
        initialNumToRender={6}
        updateCellsBatchingPeriod={50}
        extraData={`${wishlistIds.join('|')}-${itemCount}-${locale}`}
        testID="product-list"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.brand}
            colors={[theme.brand]}
          />
        }
        ListEmptyComponent={
          <EmptyCatalog
            onClear={clearFilters}
            loading={!catalogReady && !catalogError}
            loadingTitle={t('loadingCatalogTitle')}
            emptyTitle={t('noProductsFound')}
            clearLabel={t('clearFilters')}
            message={
              catalogError ??
              (!catalogReady
                ? t('loadingCatalog')
                : products.length === 0
                  ? t('catalogEmptyHint')
                  : undefined)
            }
          />
        }
      />
    </View>
  );
}

function EmptyCatalog({
  onClear,
  message,
  loading,
  loadingTitle,
  emptyTitle,
  clearLabel,
}: {
  onClear: () => void;
  message?: string;
  loading?: boolean;
  loadingTitle: string;
  emptyTitle: string;
  clearLabel: string;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{loading ? loadingTitle : emptyTitle}</Text>
      <Text style={styles.emptyKm}>{message ?? emptyTitle}</Text>
      {loading ? null : (
        <Pressable onPress={onClear} style={styles.clearBtn} accessibilityRole="button">
          <Text style={styles.clearText}>{clearLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
  },
  top: {
    gap: 8,
    paddingBottom: 8,
  },
  count: {
    paddingHorizontal: 16,
    fontFamily: theme.font.medium,
    fontSize: 12,
    color: theme.muted,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 16,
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
    gap: 6,
  },
  emptyTitle: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
    textAlign: 'center',
  },
  emptyKm: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    color: theme.muted,
    textAlign: 'center',
  },
  clearBtn: {
    marginTop: 10,
    backgroundColor: theme.brand,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    cursor: 'pointer',
  },
  clearText: {
    fontFamily: theme.font.bold,
    color: theme.white,
    fontSize: 14,
  },
});
