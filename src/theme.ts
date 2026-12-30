import { Platform, type ViewStyle } from 'react-native';

export const theme = {
  brand: '#1A4D2E',
  brandPressed: '#143D24',
  cream: '#FDFBF7',
  white: '#FFFFFF',
  border: '#E5E7EB',
  text: '#1B2420',
  muted: '#6B7280',
  soft: '#E7F0EA',
  font: {
    regular: 'NotoSansKhmer_400Regular',
    medium: 'NotoSansKhmer_500Medium',
    semibold: 'NotoSansKhmer_600SemiBold',
    bold: 'NotoSansKhmer_700Bold',
    serif: 'PlayfairDisplay_700Bold',
  },
  radius: {
    pill: 999,
    card: 16,
  },
} as const;

export function softShadow(kind: 'card' | 'float' | 'bar'): ViewStyle {
  if (Platform.OS === 'web') {
    const boxShadow = {
      card: '0 8px 18px rgba(26, 45, 36, 0.06)',
      float: '0 3px 8px rgba(20, 36, 28, 0.14)',
      bar: '0 -8px 18px rgba(20, 36, 28, 0.16)',
    }[kind];
    return { boxShadow };
  }

  return {
    shadowColor: '#1A2D24',
    shadowOpacity: kind === 'float' ? 0.16 : 0.08,
    shadowRadius: kind === 'float' ? 6 : 12,
    shadowOffset: { width: 0, height: kind === 'bar' ? -4 : 4 },
    elevation: kind === 'float' ? 3 : 4,
  };
}
