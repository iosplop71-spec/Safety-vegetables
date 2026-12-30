import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { theme } from '../theme';

type Props = {
  value: number;
  onChange: (next: number) => void;
  accessibilityName: string;
};

export function QtyStepper({ value, onChange, accessibilityName }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onChange(value - 1)}
        style={styles.step}
        accessibilityRole="button"
        accessibilityLabel={`Remove one ${accessibilityName}`}
      >
        <Ionicons name="remove" size={16} color={theme.brand} />
      </Pressable>
      <Text style={styles.qty}>{value}</Text>
      <Pressable
        onPress={() => onChange(value + 1)}
        style={[styles.step, styles.add]}
        accessibilityRole="button"
        accessibilityLabel={`Add another ${accessibilityName}`}
      >
        <Ionicons name="add" size={16} color={theme.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.brand,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.white,
  },
  add: {
    backgroundColor: theme.brand,
  },
  qty: {
    minWidth: 18,
    textAlign: 'center',
    fontFamily: theme.font.bold,
    fontSize: 15,
    color: theme.text,
  },
});
