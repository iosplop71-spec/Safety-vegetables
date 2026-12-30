import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { href } from '../lib/nav';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useAuth } from '../store/AuthContext';
import { useLanguage } from '../store/LanguageContext';
import { useShop } from '../store/ShopContext';
import { theme } from '../theme';

export function BrandHeader() {
  const { session } = useAuth();
  const { locale, setLocale, t } = useLanguage();
  const { defaultAddress, wishlistIds } = useShop();
  const addressLine = defaultAddress
    ? [defaultAddress.label, defaultAddress.address].filter(Boolean).join(' · ')
    : t('addAddress');
  const wished = wishlistIds.length;

  return (
    <View style={styles.wrap} accessibilityRole="header">
      <View style={styles.row}>
        <Pressable
          onPress={() => router.push(href('/about'))}
          style={styles.brandHit}
          accessibilityRole="button"
          accessibilityLabel={t('ourStory')}
          testID="header-about"
        >
          <View style={styles.logoWrap}>
            <Image
              source={require('../../assets/brand-icon.jpg')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="Khmer Safe Vegetable"
            />
          </View>
          <View style={styles.brandWrap}>
            <Text style={styles.brand} numberOfLines={1}>
              KSV Market
            </Text>
            <Text style={styles.tagline} numberOfLines={1}>
              បន្លែសុវត្ថិភាពខ្មែរ
            </Text>
          </View>
        </Pressable>
        <View style={styles.lang}>
          <Pressable
            onPress={() => setLocale('en')}
            style={[styles.langBtn, locale === 'en' && styles.langOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: locale === 'en' }}
            accessibilityLabel="English"
          >
            <Text style={[styles.langText, locale === 'en' && styles.langTextOn]}>{t('languageEn')}</Text>
          </Pressable>
          <Pressable
            onPress={() => setLocale('km')}
            style={[styles.langBtn, locale === 'km' && styles.langOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: locale === 'km' }}
            accessibilityLabel="Khmer"
          >
            <Text style={[styles.langText, locale === 'km' && styles.langTextOn]}>{t('languageKm')}</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => router.push(href('/wishlist'))}
          style={styles.account}
          accessibilityRole="button"
          accessibilityLabel={t('wishlistOpen')}
          testID="header-wishlist"
        >
          <Ionicons name={wished > 0 ? 'heart' : 'heart-outline'} size={22} color={theme.brand} />
        </Pressable>
        <Pressable
          onPress={() => router.push(href(session ? '/profile' : '/(auth)'))}
          style={styles.account}
          accessibilityRole="button"
          accessibilityLabel={session ? t('profile') : t('signIn')}
        >
          <Ionicons name={session ? 'person-circle-outline' : 'log-in-outline'} size={26} color={theme.brand} />
        </Pressable>
      </View>
      <Pressable
        onPress={() => router.push(href(session ? '/addresses' : '/(auth)'))}
        style={styles.addressBtn}
        accessibilityRole="button"
        accessibilityLabel={t('addresses')}
        testID="header-address"
      >
        <Ionicons name="location-outline" size={18} color={theme.brand} />
        <Text style={styles.addressLine} numberOfLines={1}>
          {session ? addressLine : t('signInAddress')}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={theme.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoWrap: {
    width: 48,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 44,
    height: 36,
  },
  brandHit: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandWrap: {
    flex: 1,
    minWidth: 0,
  },
  brand: {
    fontFamily: theme.font.serif,
    fontSize: 18,
    lineHeight: 22,
    color: theme.brand,
  },
  tagline: {
    fontFamily: theme.font.regular,
    fontSize: 11,
    lineHeight: 14,
    color: theme.muted,
  },
  lang: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
    backgroundColor: theme.white,
  },
  langBtn: {
    minHeight: 44,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  langOn: {
    backgroundColor: theme.brand,
  },
  langText: {
    fontFamily: theme.font.semibold,
    fontSize: 11,
    color: theme.brand,
  },
  langTextOn: {
    color: theme.white,
  },
  account: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  addressLine: {
    flex: 1,
    minWidth: 0,
    fontFamily: theme.font.semibold,
    fontSize: 13,
    color: theme.text,
  },
});
