import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useLanguage } from '../../store/LanguageContext';
import { useShop } from '../../store/ShopContext';
import { theme } from '../../theme';

function iconColor(color: ColorValue | undefined): string {
  return typeof color === 'string' ? color : theme.cream;
}

export default function TabLayout() {
  const { locale, t } = useLanguage();
  const khmer = locale === 'km';
  const { itemCount } = useShop();
  const cartBadge = itemCount > 0 ? (itemCount > 99 ? '99+' : itemCount) : undefined;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.cream,
        tabBarInactiveTintColor: 'rgba(253, 251, 247, 0.62)',
        tabBarStyle: {
          backgroundColor: theme.brand,
          borderTopWidth: 0,
          minHeight: khmer ? 58 : 52,
        },
        tabBarItemStyle: {
          minHeight: 44,
          paddingVertical: 4,
        },
        tabBarLabelStyle: {
          fontFamily: khmer ? theme.font.bold : theme.font.semibold,
          fontSize: khmer ? 12 : 11,
          lineHeight: khmer ? 18 : 14,
          letterSpacing: 0,
        },
        tabBarBadgeStyle: {
          backgroundColor: theme.cream,
          color: theme.brand,
          fontFamily: theme.font.bold,
          fontSize: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('shop'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="leaf-outline" size={size} color={iconColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('cart'),
          tabBarBadge: cartBadge,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="basket-outline" size={size} color={iconColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: t('orders'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={iconColor(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
