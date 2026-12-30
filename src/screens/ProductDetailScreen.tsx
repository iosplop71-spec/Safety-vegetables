import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardForm } from '../components/KeyboardForm';
import { PrimaryButton } from '../components/PrimaryButton';
import { QtyStepper } from '../components/QtyStepper';
import { ScreenHeader } from '../components/ScreenHeader';
import { getProductImage } from '../data/productImages';
import { shopError, useShop } from '../store/ShopContext';
import { theme } from '../theme';
import type { ProductOption, SelectedOption } from '../types';
import { formatRiel, formatUnit } from '../utils/format';

export default function ProductDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = Array.isArray(id) ? id[0] : id ?? '';
  const { getProduct, getCategory, getOptionGroups, addToCart, getQuantity } = useShop();
  const product = getProduct(productId);
  const groups = getOptionGroups(productId);

  const preferred = useMemo(() => {
    const seed: Record<string, string> = {};
    for (const group of groups) {
      const inStock = group.options.find((option) => option.inStock);
      if (inStock) seed[group.id] = inStock.id;
    }
    return seed;
  }, [groups]);

  const [selected, setSelected] = useState<Record<string, string>>(preferred);
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selection: SelectedOption[] = groups.map((group) => {
    const optionId = selected[group.id] ?? preferred[group.id];
    const option = group.options.find((item) => item.id === optionId);
    return {
      groupId: group.id,
      groupName: group.name,
      optionId: option?.id ?? '',
      optionName: option?.name ?? '',
      priceDeltaRiel: option?.priceDeltaRiel ?? 0,
    };
  });

  const unitPrice = (product?.priceRiel ?? 0) + selection.reduce((sum, item) => sum + item.priceDeltaRiel, 0);
  const missingRequired = groups.some((group) => {
    if (!group.required) return false;
    const option = group.options.find((item) => item.id === (selected[group.id] ?? preferred[group.id]));
    return !option || !option.inStock;
  });

  if (!product) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Product" />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Product not found</Text>
        </View>
      </View>
    );
  }

  const onAdd = async () => {
    if (!product.inStock) {
      setError('This product is out of stock.');
      return;
    }
    if (missingRequired) {
      setError('Choose an in-stock option for each required group.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await addToCart(product.id, { quantity: qty, note, selectedOptions: selection.filter((item) => item.optionId) });
      router.back();
    } catch (caught) {
      setError(shopError(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={product.name} subtitle={product.nameKm} />
      <KeyboardForm
        contentContainerStyle={styles.content}
        footer={
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <PrimaryButton
              label={`Add to Basket · ${formatRiel(unitPrice * qty)}`}
              onPress={() => void onAdd()}
              loading={busy}
              disabled={!product.inStock || missingRequired}
              testID="add-to-basket"
            />
          </View>
        }
      >
        <Image
          source={getProductImage(product.imageFile)}
          style={styles.image}
          contentFit="cover"
          recyclingKey={product.id}
          cachePolicy="memory-disk"
          transition={0}
        />
        <Text style={styles.category}>{getCategory(product.category)?.name ?? product.category}</Text>
        <Text style={styles.price}>
          {formatRiel(unitPrice)}
          <Text style={styles.unit}> {formatUnit(product.unit)}</Text>
        </Text>
        {!product.inStock ? <Text style={styles.oos}>Out of stock</Text> : null}

        {groups.map((group) => (
          <View key={group.id} style={styles.card}>
            <Text style={styles.heading}>
              {group.name}
              {group.required ? ' · required' : ''}
            </Text>
            <Text style={styles.hint}>{group.nameKm}</Text>
            {group.options.map((option) => (
              <OptionRow
                key={option.id}
                option={option}
                selected={(selected[group.id] ?? preferred[group.id]) === option.id}
                onPress={() => {
                  if (!option.inStock) return;
                  setSelected((current) => ({ ...current, [group.id]: option.id }));
                }}
              />
            ))}
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.heading}>Note for shop</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Ripe, extra chili, no ice…"
            placeholderTextColor="#8A938C"
            style={styles.input}
            multiline
          />
        </View>

        <View style={styles.qtyRow}>
          <Text style={styles.heading}>Quantity</Text>
          <QtyStepper value={qty} onChange={(next) => setQty(Math.max(1, next))} accessibilityName={product.name} />
        </View>
        {getQuantity(product.id) > 0 ? (
          <Text style={styles.inBasket}>Already in basket · {getQuantity(product.id)}</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </KeyboardForm>
    </View>
  );
}

function OptionRow({
  option,
  selected,
  onPress,
}: {
  option: ProductOption;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!option.inStock}
      style={[styles.option, selected && styles.optionOn, !option.inStock && styles.optionOff]}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !option.inStock }}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.dot} /> : null}</View>
      <View style={styles.optionCopy}>
        <Text style={styles.optionName}>{option.name}</Text>
        <Text style={styles.optionKm}>{option.inStock ? option.nameKm : 'Out of stock'}</Text>
      </View>
      {option.priceDeltaRiel ? <Text style={styles.delta}>+{formatRiel(option.priceDeltaRiel)}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.cream },
  content: { padding: 16, gap: 12, paddingBottom: 28 },
  image: { width: '100%', aspectRatio: 1.2, borderRadius: theme.radius.card, backgroundColor: theme.soft },
  category: { fontFamily: theme.font.medium, fontSize: 12, color: theme.muted },
  price: { fontFamily: theme.font.bold, fontSize: 22, color: theme.brand },
  unit: { fontFamily: theme.font.medium, fontSize: 14, color: theme.muted },
  oos: { fontFamily: theme.font.semibold, color: '#B45353' },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 8,
  },
  heading: { fontFamily: theme.font.serif, fontSize: 18, color: theme.brand },
  hint: { fontFamily: theme.font.regular, fontSize: 12, color: theme.muted, marginTop: -4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    minHeight: 44,
    padding: 10,
    backgroundColor: theme.cream,
  },
  optionOn: { borderColor: theme.brand, backgroundColor: theme.soft },
  optionOff: { opacity: 0.45 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C5CDC8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: theme.brand },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.brand },
  optionCopy: { flex: 1 },
  optionName: { fontFamily: theme.font.semibold, fontSize: 14, color: theme.text },
  optionKm: { fontFamily: theme.font.regular, fontSize: 12, color: theme.muted },
  delta: { fontFamily: theme.font.medium, color: theme.brand },
  input: {
    minHeight: 80,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.cream,
    paddingHorizontal: 12,
    paddingTop: 10,
    textAlignVertical: 'top',
    fontFamily: theme.font.regular,
    fontSize: 15,
    color: theme.text,
  },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inBasket: { fontFamily: theme.font.medium, color: theme.brand },
  error: { fontFamily: theme.font.medium, color: '#B45353' },
  footer: { paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: theme.border },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missingTitle: { fontFamily: theme.font.serif, fontSize: 20, color: theme.brand },
});
