import {
  NotoSansKhmer_400Regular,
  NotoSansKhmer_500Medium,
  NotoSansKhmer_600SemiBold,
  NotoSansKhmer_700Bold,
} from '@expo-google-fonts/noto-sans-khmer';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OfflineOverlay } from '../components/OfflineOverlay';
import { PushRegistrar } from '../components/PushRegistrar';
import { AuthProvider } from '../store/AuthContext';
import { LanguageProvider } from '../store/LanguageContext';
import { NetworkProvider } from '../store/NetworkContext';
import { ShopProvider } from '../store/ShopContext';
import { WEB_FRAME_AT, WEB_PHONE_MAX } from '../lib/layout';
import { theme } from '../theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    NotoSansKhmer_400Regular,
    NotoSansKhmer_500Medium,
    NotoSansKhmer_600SemiBold,
    NotoSansKhmer_700Bold,
    PlayfairDisplay_700Bold,
  });
  const { width } = useWindowDimensions();
  const framed = Platform.OS === 'web' && width > WEB_FRAME_AT;
  const ready = loaded || Boolean(error);

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <LanguageProvider>
      <NetworkProvider>
        <AuthProvider>
          <ShopProvider>
            <StatusBar style="dark" />
            <OfflineOverlay />
            <PushRegistrar />
            <View style={[styles.canvas, framed && styles.canvasFramed]}>
              <View style={[styles.phone, framed && styles.phoneFramed]}>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: theme.cream },
                    animation: Platform.OS === 'android' ? 'fade' : 'slide_from_right',
                    animationDuration: Platform.OS === 'android' ? 180 : 280,
                  }}
                >
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="(auth)" />
                  <Stack.Screen name="auth/callback" />
                  <Stack.Screen name="auth/reset-password" />
                  <Stack.Screen name="product/[id]" />
                  <Stack.Screen name="addresses" />
                  <Stack.Screen name="profile" />
                  <Stack.Screen name="shop-payments" />
                  <Stack.Screen name="about" />
                  <Stack.Screen name="wishlist" />
                  <Stack.Screen name="checkout" />
                  <Stack.Screen name="order/[id]" />
                </Stack>
              </View>
            </View>
          </ShopProvider>
        </AuthProvider>
      </NetworkProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: theme.cream,
  },
  canvasFramed: {
    backgroundColor: '#E6EFE8',
    alignItems: 'center',
  },
  phone: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: theme.cream,
  },
  phoneFramed: {
    maxWidth: WEB_PHONE_MAX,
    width: '100%',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.border,
  },
});
