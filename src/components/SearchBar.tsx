import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useLanguage } from '../store/LanguageContext';
import { softShadow, theme } from '../theme';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function SearchBar({ value, onChange, placeholder = 'Search products' }: Props) {
  const { locale } = useLanguage();
  return (
    <View style={styles.bar}>
      <Ionicons name="search" size={18} color={theme.brand} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#8A938C"
        style={[styles.input, locale === 'km' && styles.inputKm]}
        selectionColor={theme.brand}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
        accessibilityLabel={placeholder}
        testID="search-input"
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChange('')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={styles.clear}
        >
          <Ionicons name="close" size={16} color={theme.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 16,
    minHeight: 48,
    height: 48,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...softShadow('float'),
  },
  input: {
    flex: 1,
    minHeight: 44,
    height: 46,
    paddingVertical: 0,
    fontFamily: theme.font.regular,
    fontSize: 14,
    color: theme.text,
    letterSpacing: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  inputKm: {
    fontSize: 14,
    lineHeight: 24,
    letterSpacing: 0,
  },
  clear: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.soft,
  },
});
