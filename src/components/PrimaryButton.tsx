import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { AppText as Text } from './AppText';
import { theme } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
};

export function PrimaryButton({ label, onPress, disabled, loading, testID }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive }}
      style={({ pressed }) => [
        styles.btn,
        inactive && styles.disabled,
        pressed && !inactive && styles.pressed,
      ]}
    >
      {loading ? <ActivityIndicator color={theme.white} /> : <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.brand,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  disabled: {
    backgroundColor: '#C5CDC8',
  },
  pressed: {
    backgroundColor: theme.brandPressed,
  },
  label: {
    color: theme.white,
    fontFamily: theme.font.bold,
    fontSize: 16,
  },
});
