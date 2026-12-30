import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { softShadow, theme } from '../theme';

type Props = {
  count: number;
  refreshing: boolean;
  onRefresh: () => void;
  onPressBasket: () => void;
};

export function BottomBar({ count, refreshing, onRefresh, onPressBasket }: Props) {
  const insets = useSafeAreaInsets();
  const label = count > 99 ? '99+' : String(count);

  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <Pressable
          onPress={onRefresh}
          style={({ pressed }) => [styles.refresh, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Refresh catalog"
          testID="refresh-button"
        >
          {refreshing ? (
            <ActivityIndicator color={theme.white} size="small" />
          ) : (
            <Ionicons name="refresh" size={20} color={theme.white} />
          )}
          <Text style={styles.refreshText}>Refresh</Text>
        </Pressable>
        <Pressable
          onPress={onPressBasket}
          style={({ pressed }) => [styles.basket, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Basket, ${count} items`}
          testID="basket-button"
        >
          <Ionicons name="basket-outline" size={16} color={theme.white} />
          <Text style={styles.basketText}>Basket</Text>
          <View style={styles.count}>
            <Text style={styles.countText}>{label}</Text>
          </View>
        </Pressable>
      </View>
      <View style={{ height: Math.max(insets.bottom, 0) }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: theme.brand,
    ...softShadow('bar'),
  },
  inner: {
    minHeight: 62,
    justifyContent: 'center',
  },
  refresh: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 8,
    cursor: 'pointer',
  },
  refreshText: {
    color: theme.white,
    fontFamily: theme.font.semibold,
    fontSize: 13,
    lineHeight: 16,
  },
  basket: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
    cursor: 'pointer',
  },
  basketText: {
    color: theme.white,
    fontFamily: theme.font.medium,
    fontSize: 13,
  },
  count: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    backgroundColor: theme.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: theme.brand,
    fontFamily: theme.font.bold,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.72,
  },
});
