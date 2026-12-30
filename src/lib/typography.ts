import { Platform, type TextStyle } from 'react-native';

const KHMER_RE = /[\u1780-\u17FF]/;
const KHMER_LINE_MULT = 1.7;

export function hasKhmer(value: unknown): boolean {
  if (typeof value === 'string') return KHMER_RE.test(value);
  if (Array.isArray(value)) return value.some(hasKhmer);
  return false;
}

export function khmerTextStyle(fontSize?: number, lineHeight?: number): TextStyle {
  const size = typeof fontSize === 'number' ? fontSize : 15;
  const minLine = Math.round(size * KHMER_LINE_MULT);
  const web =
    Platform.OS === 'web'
      ? ({
          wordBreak: 'keep-all',
          overflowWrap: 'normal',
        } as TextStyle)
      : null;
  return {
    letterSpacing: 0,
    lineHeight: lineHeight && lineHeight >= minLine ? lineHeight : minLine,
    ...web,
  };
}
