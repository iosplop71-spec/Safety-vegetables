import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BasketLine } from '../types';
import { theme } from '../theme';
import { formatRiel, formatUnit } from '../utils/format';

type Props = {
  visible: boolean;
  lines: BasketLine[];
  onClose: () => void;
  onChange: (id: string, quantity: number) => void;
};

export function BasketSheet({ visible, lines, onClose, onChange }: Props) {
  const insets = useSafeAreaInsets();
  const total = lines.reduce((sum, line) => sum + line.product.priceRiel * line.quantity, 0);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close basket" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Basket</Text>
              <Text style={styles.titleKm}>កន្ត្រក</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={18} color={theme.text} />
            </Pressable>
          </View>

          {lines.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Your basket is empty</Text>
              <Text style={styles.emptyKm}>កន្ត្រកនៅទទេ</Text>
            </View>
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
              {lines.map((line) => (
                <View key={line.product.id} style={styles.line}>
                  <View style={styles.lineCopy}>
                    <Text style={styles.name} numberOfLines={1}>
                      {line.product.name}
                    </Text>
                    <Text style={styles.km} numberOfLines={1}>
                      {line.product.nameKm}
                    </Text>
                    <Text style={styles.linePrice}>
                      {formatRiel(line.product.priceRiel)} {formatUnit(line.product.unit)}
                    </Text>
                  </View>
                  <View style={styles.stepper}>
                    <Pressable
                      onPress={() => onChange(line.product.id, line.quantity - 1)}
                      style={styles.step}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove one ${line.product.name}`}
                    >
                      <Ionicons name="remove" size={16} color={theme.brand} />
                    </Pressable>
                    <Text style={styles.qty}>{line.quantity}</Text>
                    <Pressable
                      onPress={() => onChange(line.product.id, line.quantity + 1)}
                      disabled={!line.product.inStock}
                      style={[styles.step, styles.stepAdd, !line.product.inStock && styles.stepDisabled]}
                      accessibilityRole="button"
                      accessibilityLabel={`Add another ${line.product.name}`}
                    >
                      <Ionicons name="add" size={16} color={theme.white} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}

          {lines.length > 0 ? (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatRiel(total)}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 36, 28, 0.45)',
  },
  sheet: {
    maxHeight: '78%',
    backgroundColor: theme.cream,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D9DED9',
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  title: {
    fontFamily: theme.font.serif,
    fontSize: 24,
    lineHeight: 28,
    color: theme.brand,
  },
  titleKm: {
    fontFamily: theme.font.regular,
    fontSize: 13,
    color: theme.muted,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    paddingHorizontal: 18,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    fontFamily: theme.font.semibold,
    fontSize: 16,
    color: theme.text,
  },
  emptyKm: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    color: theme.muted,
  },
  scroll: {
    maxHeight: 340,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  lineCopy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: theme.font.bold,
    fontSize: 14,
    color: theme.text,
  },
  km: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: '#5E6B64',
    marginTop: 1,
  },
  linePrice: {
    marginTop: 3,
    fontFamily: theme.font.medium,
    fontSize: 12,
    color: theme.muted,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  step: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.brand,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.white,
  },
  stepAdd: {
    backgroundColor: theme.brand,
  },
  stepDisabled: {
    backgroundColor: '#C5CDC8',
    borderColor: '#C5CDC8',
  },
  qty: {
    minWidth: 16,
    textAlign: 'center',
    fontFamily: theme.font.bold,
    fontSize: 14,
    color: theme.text,
  },
  totalRow: {
    marginTop: 4,
    marginHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: theme.font.medium,
    fontSize: 14,
    color: theme.muted,
  },
  totalValue: {
    fontFamily: theme.font.bold,
    fontSize: 18,
    color: theme.brand,
  },
});
