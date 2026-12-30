import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hasKhmer } from '../lib/typography';
import { theme } from '../theme';
import { AppText as Text } from './AppText';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
};

export function ScreenHeader({ title, subtitle, onBack, showBack = true }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: Math.max(insets.top, 12) }]}>
      {showBack ? (
        <Pressable
          onPress={onBack ?? (() => router.back())}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={theme.brand} />
        </Pressable>
      ) : null}
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={hasKhmer(title) ? 2 : 1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {showBack ? <View style={styles.spacer} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
    backgroundColor: theme.cream,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    lineHeight: 26,
    color: theme.brand,
  },
  subtitle: {
    marginTop: 1,
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  spacer: {
    width: 44,
  },
  pressed: {
    opacity: 0.7,
  },
});
