import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { theme } from '../theme';

export interface FilterChip {
  id: string;
  label: string;
  labelKm?: string;
  icon?: string;
}

type Props = {
  items: FilterChip[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export function FilterRow({ items, selectedId, onSelect }: Props) {
  if (items.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroller}
      contentContainerStyle={styles.content}
    >
      {items.map((item) => {
        const active = item.id === selectedId;
        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.labelKm ? `${item.label}, ${item.labelKm}` : item.label}
            style={({ pressed }) => [
              styles.chip,
              !item.icon && styles.chipNoIcon,
              active && styles.chipActive,
              pressed && styles.chipPressed,
            ]}
          >
            {item.icon ? (
              <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                <Text style={styles.icon}>{item.icon}</Text>
              </View>
            ) : null}
            <View style={styles.labelCol}>
              <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                {item.label}
              </Text>
              {item.labelKm ? (
                <Text style={[styles.sublabel, active && styles.sublabelActive]} numberOfLines={1}>
                  {item.labelKm}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroller: {
    flexGrow: 0,
  },
  content: {
    paddingLeft: 16,
    paddingRight: 8,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 8,
    paddingLeft: 6,
    paddingRight: 12,
    minHeight: 52,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    cursor: 'pointer',
  },
  chipNoIcon: {
    paddingLeft: 14,
  },
  chipActive: {
    backgroundColor: theme.brand,
    borderColor: theme.brand,
  },
  chipPressed: {
    opacity: 0.84,
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F4F7F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  icon: {
    fontSize: 13,
    lineHeight: 16,
  },
  labelCol: {
    maxWidth: 140,
  },
  label: {
    fontFamily: theme.font.medium,
    fontSize: 13,
    lineHeight: 16,
    color: theme.text,
  },
  labelActive: {
    color: theme.white,
  },
  sublabel: {
    fontFamily: theme.font.regular,
    fontSize: 11,
    lineHeight: 14,
    color: theme.muted,
  },
  sublabelActive: {
    color: 'rgba(255,255,255,0.82)',
  },
});
