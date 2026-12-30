import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useLanguage } from '../store/LanguageContext';
import { theme } from '../theme';
import type { DeliveryPin } from '../types';
import { getGoogleMapsBrowserKey, readDeviceLocation, reverseLabel } from '../utils/deviceLocation';
import { distanceFromStore, formatPin, pinWasShared } from '../utils/delivery';
import { DeliveryMap } from './DeliveryMap';

type Props = {
  pin: DeliveryPin;
  onChange?: (pin: DeliveryPin, meta?: { address?: string }) => void;
  editable?: boolean;
};

export function LocationPicker({ pin, onChange, editable = true }: Props) {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const mapHeight = width < 360 ? 168 : 220;
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const km = distanceFromStore(pin);
  const shared = pinWasShared(pin);
  const mapsKeyConfigured = Boolean(getGoogleMapsBrowserKey());
  const [mapSource, setMapSource] = useState<'google' | 'osm'>('osm');

  const applyCoords = async (
    latitude: number,
    longitude: number,
    source: DeliveryPin['source'],
    fallbackLabel: string,
  ) => {
    setError(null);
    const geo = await reverseLabel(latitude, longitude);
    onChange?.({
      latitude,
      longitude,
      label: geo.label === 'Pinned drop-off' ? fallbackLabel : geo.label,
      source,
    }, { address: geo.address });
  };

  const onPick = (latitude: number, longitude: number) => {
    void applyCoords(latitude, longitude, 'map', 'Pinned drop-off');
  };

  const onShare = async () => {
    setLocating(true);
    setError(null);
    try {
      const result = await readDeviceLocation();
      onChange?.(result.pin, { address: result.address });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not read your location.');
    } finally {
      setLocating(false);
    }
  };

  const onConfirm = () => {
    onChange?.({
      ...pin,
      source: pin.source === 'gps' ? 'gps' : 'map',
      label: pin.label || 'Pinned drop-off',
    });
  };

  return (
    <View style={styles.wrap}>
      <View style={[styles.mapShell, { height: mapHeight }]} testID="delivery-map">
        <DeliveryMap
          pin={pin}
          interactive={editable}
          onPick={editable ? onPick : undefined}
          onSourceChange={setMapSource}
        />
      </View>

      <View style={styles.summary}>
        <Text style={styles.label} numberOfLines={2}>
          {pin.label}
        </Text>
        <Text style={styles.coords}>
          {formatPin(pin)} · {km} {t('kmFromStore')}
        </Text>
        {typeof pin.accuracyMeters === 'number' ? (
          <Text style={styles.meta}>
            {t('gpsAccuracy')} ±{Math.round(pin.accuracyMeters)} m
          </Text>
        ) : null}
        <Text style={styles.meta}>
          {shared ? (pin.source === 'gps' ? t('sharedGps') : t('pinnedMap')) : t('pinHelp')}
        </Text>
      </View>

      {editable ? (
        <View style={styles.actions}>
          <Pressable
            onPress={() => void onShare()}
            disabled={locating}
            style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed, locating && styles.disabled]}
            accessibilityRole="button"
            accessibilityLabel={t('shareLocation')}
            testID="share-location"
          >
            {locating ? (
              <ActivityIndicator color={theme.white} />
            ) : (
              <>
                <Ionicons name="navigate" size={16} color={theme.white} />
                <Text style={styles.primaryText}>{t('shareLocation')}</Text>
              </>
            )}
          </Pressable>
          <Pressable
            onPress={onConfirm}
            style={({ pressed }) => [styles.secondary, shared && styles.secondaryOn, pressed && styles.secondaryPressed]}
            accessibilityRole="button"
            accessibilityLabel={t('confirmPin')}
            testID="confirm-pin"
          >
            <Ionicons name={shared ? 'checkmark-circle' : 'location-outline'} size={16} color={theme.brand} />
            <Text style={styles.secondaryText}>{shared ? t('pinSaved') : t('confirmPin')}</Text>
          </Pressable>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.attr}>
        {mapSource === 'google' ? t('mapGoogle') : mapsKeyConfigured ? t('mapOsmFallback') : t('mapOsm')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  mapShell: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#C9D9CE',
    backgroundColor: '#E7F0EA',
  },
  summary: {
    gap: 2,
    paddingHorizontal: 2,
  },
  label: {
    fontFamily: theme.font.semibold,
    fontSize: 14,
    color: theme.text,
  },
  coords: {
    fontFamily: theme.font.medium,
    fontSize: 12,
    color: theme.brand,
  },
  meta: {
    fontFamily: theme.font.regular,
    fontSize: 12,
    color: theme.muted,
  },
  actions: {
    gap: 8,
  },
  primary: {
    minHeight: 48,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.brand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryPressed: {
    backgroundColor: theme.brandPressed,
  },
  primaryText: {
    color: theme.white,
    fontFamily: theme.font.bold,
    fontSize: 15,
  },
  secondary: {
    minHeight: 48,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.brand,
    backgroundColor: theme.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  secondaryOn: {
    backgroundColor: theme.soft,
  },
  secondaryPressed: {
    opacity: 0.85,
  },
  secondaryText: {
    color: theme.brand,
    fontFamily: theme.font.bold,
    fontSize: 15,
  },
  disabled: {
    opacity: 0.7,
  },
  error: {
    fontFamily: theme.font.medium,
    fontSize: 13,
    color: '#B45353',
  },
  attr: {
    fontFamily: theme.font.regular,
    fontSize: 11,
    color: '#9AA39D',
  },
});
