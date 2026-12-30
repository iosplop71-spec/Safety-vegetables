import { Modal, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useLanguage } from '../store/LanguageContext';
import { useNetwork } from '../store/NetworkContext';
import { theme } from '../theme';

export function OfflineOverlay() {
  const { isOffline } = useNetwork();
  const { t } = useLanguage();
  return (
    <Modal visible={isOffline} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop} accessibilityRole="alert">
        <View style={styles.card}>
          <Text style={styles.title}>{t('offlineTitle')}</Text>
          <Text style={styles.copy}>{t('offlineBody')}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 77, 46, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  card: {
    backgroundColor: theme.cream,
    borderRadius: theme.radius.card,
    padding: 22,
    gap: 10,
    maxWidth: 400,
    width: '100%',
  },
  title: {
    fontFamily: theme.font.serif,
    fontSize: 22,
    color: theme.brand,
    textAlign: 'center',
  },
  copy: {
    fontFamily: theme.font.regular,
    fontSize: 14,
    lineHeight: 20,
    color: theme.text,
    textAlign: 'center',
  },
});
