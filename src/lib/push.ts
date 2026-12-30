import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';
import { getSupabase } from './supabase';

const PROJECT_ID =
  Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId ?? null;

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export function orderIdFromNotification(
  notification: Notifications.Notification | Notifications.NotificationResponse | null | undefined,
): string | null {
  const data =
    notification && 'notification' in notification
      ? notification.notification.request.content.data
      : notification?.request.content.data;
  const orderId = data?.orderId;
  return typeof orderId === 'string' && orderId ? orderId : null;
}

export async function presentOrderStatusAlert(input: {
  orderId: string;
  publicId: string;
  title: string;
  detail: string;
}): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: input.title,
        body: `${input.publicId} · ${input.detail}`,
        data: { orderId: input.orderId },
        sound: 'default',
      },
      trigger: null,
    });
  } catch {
    // Local alerts are best-effort (simulators / denied permission).
  }
}

export async function registerDevicePushToken(): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  if (!PROJECT_ID) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Order updates',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 180, 120, 180],
      lightColor: '#1A4D2E',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  const granted =
    existing.granted ||
    existing.ios?.status === IosAuthorizationStatus.PROVISIONAL ||
    (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return null;

  const { data } = await Notifications.getExpoPushTokenAsync({ projectId: PROJECT_ID });
  if (!data) return null;

  const supabase = getSupabase();
  const { error } = await supabase.rpc('register_push_token', {
    p_token: data,
    p_platform: Platform.OS,
  });
  if (error) throw error;
  return data;
}

export async function unregisterDevicePushToken(token: string | null): Promise<void> {
  if (!token) return;
  try {
    const supabase = getSupabase();
    await supabase.from('device_push_tokens').delete().eq('expo_push_token', token);
  } catch {
    // Sign-out should continue even if token cleanup fails.
  }
}
