import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { ABOUT, ABOUT_HERO_IMAGE, ABOUT_LINKS } from '../data/about';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';

function open(url: string): void {
  void Linking.openURL(url);
}

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const { locale } = useLanguage();
  const copy = ABOUT[locale];

  return (
    <View style={styles.root}>
      <ScreenHeader title={copy.storyTitle} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          locale === 'km' && styles.contentKm,
          { paddingBottom: Math.max(insets.bottom, 28) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>{copy.eyebrow}</Text>
        <Text style={styles.heroTitle}>{copy.titleLine1}</Text>
        <Text style={styles.heroTitle}>{copy.titleLine2}</Text>
        <Text style={styles.body}>{copy.intro1}</Text>
        <Text style={styles.body}>{copy.intro2}</Text>
        <Pressable
          onPress={() => router.navigate('/')}
          style={styles.shopBtn}
          accessibilityRole="button"
          accessibilityLabel={copy.shopNow}
        >
          <Text style={styles.shopText}>{copy.shopNow}</Text>
        </Pressable>
        <Image source={ABOUT_HERO_IMAGE} style={styles.heroImage} contentFit="cover" />
        <Text style={styles.caption}>{copy.caption}</Text>

        <Text style={styles.eyebrow}>{copy.lookEyebrow}</Text>
        <Text style={styles.sectionTitle}>{copy.lookTitle}</Text>
        <Text style={styles.body}>{copy.lookLead}</Text>
        {copy.steps.map((step) => (
          <View key={step.n} style={styles.card}>
            <Image source={step.image} style={styles.stepImage} contentFit="cover" />
            <Text style={styles.stepN}>{step.n}</Text>
            <Text style={styles.cardTitle}>{step.title}</Text>
            <Text style={styles.body}>{step.body}</Text>
          </View>
        ))}

        <Text style={styles.eyebrow}>{copy.greensEyebrow}</Text>
        <Text style={styles.sectionTitle}>{copy.greensTitle}</Text>
        <Text style={styles.body}>{copy.greensLead}</Text>
        {copy.greens.map((item) => (
          <View key={item.title} style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        ))}

        <Text style={styles.eyebrow}>{copy.contactEyebrow}</Text>
        <Text style={styles.sectionTitle}>{copy.contactTitle}</Text>
        <Text style={styles.body}>{copy.contactLead}</Text>
        <View style={styles.card}>
          <LinkRow icon="call-outline" label={copy.phoneLabel} onPress={() => open(ABOUT_LINKS.phone)} />
          <LinkRow icon="mail-outline" label={copy.emailLabel} onPress={() => open(ABOUT_LINKS.email)} />
          <LinkRow icon="paper-plane-outline" label={copy.telegramLabel} onPress={() => open(ABOUT_LINKS.telegram)} />
          <Text style={styles.address}>{copy.address}</Text>
          <LinkRow icon="navigate-outline" label={copy.directions} onPress={() => open(ABOUT_LINKS.maps)} />
          <Text style={styles.hours}>{copy.hours}</Text>
        </View>

        <Text style={styles.footerTag}>{copy.footerTag}</Text>
        <Text style={styles.body}>{copy.footerBlurb}</Text>
        <LinkRow icon="logo-facebook" label={copy.facebook} onPress={() => open(ABOUT_LINKS.facebook)} />
        <Pressable onPress={() => router.navigate('/')} style={styles.textLink} accessibilityRole="button">
          <Text style={styles.link}>{copy.shopNow}</Text>
        </Pressable>
        <Text style={styles.copyright}>{copy.copyright}</Text>
        <Text style={styles.caption}>{copy.footerLine}</Text>
      </ScrollView>
    </View>
  );
}

function LinkRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.linkRow} accessibilityRole="link" accessibilityLabel={label}>
      <Ionicons name={icon} size={18} color={theme.brand} />
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.cream,
  },
  content: {
    paddingHorizontal: 16,
    gap: 10,
  },
  contentKm: {
    gap: 14,
  },
  eyebrow: {
    marginTop: 12,
    fontFamily: theme.font.semibold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: theme.brand,
  },
  heroTitle: {
    fontFamily: theme.font.serif,
    fontSize: 28,
    lineHeight: 34,
    color: theme.brand,
  },
  sectionTitle: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    lineHeight: 28,
    color: theme.brand,
  },
  body: {
    fontFamily: theme.font.regular,
    fontSize: 15,
    lineHeight: 22,
    color: theme.text,
  },
  caption: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  shopBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.brand,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  shopText: {
    color: theme.white,
    fontFamily: theme.font.bold,
    fontSize: 14,
  },
  heroImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.radius.card,
    backgroundColor: theme.soft,
  },
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 8,
  },
  stepImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    backgroundColor: theme.soft,
  },
  stepN: {
    fontFamily: theme.font.bold,
    fontSize: 13,
    color: theme.brand,
  },
  cardTitle: {
    fontFamily: theme.font.semibold,
    fontSize: 17,
    color: theme.text,
  },
  address: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    lineHeight: 20,
    color: theme.text,
  },
  hours: {
    fontFamily: theme.font.regular,
    fontSize: 13,
    lineHeight: 18,
    color: theme.muted,
  },
  linkRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  link: {
    flex: 1,
    fontFamily: theme.font.semibold,
    fontSize: 15,
    color: theme.brand,
  },
  footerTag: {
    marginTop: 8,
    fontFamily: theme.font.bold,
    fontSize: 13,
    letterSpacing: 0.6,
    color: theme.brand,
  },
  textLink: {
    minHeight: 44,
    justifyContent: 'center',
  },
  copyright: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
});
