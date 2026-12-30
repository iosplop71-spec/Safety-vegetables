import { Platform, useWindowDimensions } from 'react-native';

/** Apple HIG / Material minimum tap target. */
export const TAP_MIN = 44;

/** Web desktop paints a phone shell this wide; catalog columns must use this, not the browser width. */
export const WEB_PHONE_MAX = 430;
export const WEB_FRAME_AT = 520;

/** Content width the shop actually paints in (phone frame on web). */
export function catalogWidth(windowWidth: number): number {
  if (Platform.OS === 'web' && windowWidth > WEB_FRAME_AT) {
    return Math.min(windowWidth, WEB_PHONE_MAX);
  }
  return windowWidth;
}

export function gridColumns(width: number): 2 | 3 {
  return width >= 720 ? 3 : 2;
}

export function screenGutter(width: number): number {
  if (width < 360) return 8;
  if (width >= 720) return 20;
  return 12;
}

export function useCatalogLayout() {
  const { width: windowWidth, height } = useWindowDimensions();
  const width = catalogWidth(windowWidth);
  const columns = gridColumns(width);
  const gutter = screenGutter(width);
  return { width, height, columns, gutter, compact: width < 360 };
}

/** Expo Android is edge-to-edge, so the window does not resize for the keyboard. */
export const keyboardBehavior = Platform.OS === 'web' ? undefined : ('padding' as const);
