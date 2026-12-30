import { Platform, StyleSheet, Text, type TextProps } from 'react-native';
import { hasKhmer, khmerTextStyle } from '../lib/typography';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';

export function AppText({ style, children, ...rest }: TextProps) {
  const { locale } = useLanguage();
  const khmer = locale === 'km' || hasKhmer(children);
  const flat = StyleSheet.flatten(style);
  const fontSize = typeof flat?.fontSize === 'number' ? flat.fontSize : undefined;
  const lineHeight = typeof flat?.lineHeight === 'number' ? flat.lineHeight : undefined;
  const swapSerif = khmer && flat?.fontFamily === theme.font.serif;

  return (
    <Text
      {...rest}
      textBreakStrategy={khmer ? 'highQuality' : rest.textBreakStrategy}
      style={[
        style,
        khmer && khmerTextStyle(fontSize, lineHeight),
        swapSerif ? { fontFamily: theme.font.bold } : null,
        Platform.OS === 'android' && khmer ? { includeFontPadding: true } : null,
      ]}
    >
      {children}
    </Text>
  );
}
