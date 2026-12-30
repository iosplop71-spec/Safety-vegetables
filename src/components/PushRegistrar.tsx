import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { href } from '../lib/nav';
import { orderIdFromNotification, registerDevicePushToken, unregisterDevicePushToken } from '../lib/push';
import { useAuth } from '../store/AuthContext';

/** Registers the Expo push token after sign-in and opens the order on tap. */
export function PushRegistrar() {
  const { session } = useAuth();
  const tokenRef = useRef<string | null>(null);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (!userId) {
      const previous = tokenRef.current;
      tokenRef.current = null;
      if (previous) void unregisterDevicePushToken(previous);
      return;
    }
    let active = true;
    void registerDevicePushToken()
      .then((token) => {
        if (active) tokenRef.current = token;
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const orderId = orderIdFromNotification(response);
      if (orderId) router.push(href(`/order/${orderId}`));
    });
    return () => sub.remove();
  }, []);

  return null;
}
