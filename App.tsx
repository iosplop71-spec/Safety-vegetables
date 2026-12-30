import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import {
  NotoSansKhmer_400Regular,
  NotoSansKhmer_500Medium,
  NotoSansKhmer_600SemiBold,
  NotoSansKhmer_700Bold,
} from '@expo-google-fonts/noto-sans-khmer';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Image } from 'expo-image';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import CatalogScreen from './src/screens/CatalogScreen';
import { theme } from './src/theme';

export default function App() {
  const [loaded, error] = useFonts({
    NotoSansKhmer_400Regular,
    NotoSansKhmer_500Medium,
    NotoSansKhmer_600SemiBold,
    NotoSansKhmer_700Bold,
    PlayfairDisplay_700Bold,
  });
  const { width } = useWindowDimensions();
  const framed = Platform.OS === 'web' && width > 520;

  if (!loaded && !error) {
    return (
      <View style={styles.splash}>
        <Image
          source={require('./assets/brand-icon.jpg')}
          style={styles.splashLogo}
          contentFit="contain"
        />
        <Text style={styles.splashTitle}>Khmer Safe Vegetable</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={[styles.canvas, framed && styles.canvasFramed]}>
        <View style={[styles.phone, framed && styles.phoneFramed]}>
          <CatalogScreen />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: theme.cream,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  splashLogo: {
    width: 160,
    height: 128,
  },
  splashTitle: {
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
    fontSize: 22,
    color: theme.brand,
  },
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
    maxWidth: 430,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.border,
  },
});
