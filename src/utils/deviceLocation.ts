import * as Location from 'expo-location';
import { Platform } from 'react-native';
import type { DeliveryPin } from '../types';

/**
 * Browser Maps JavaScript API key.
 * Set `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` in a local `.env` (see `.env.example`).
 * Native Expo Go maps do not need this; it is for web tiles and optional Static Maps.
 */
export function getGoogleMapsBrowserKey(): string | undefined {
  const key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? '';
  if (key.length < 20) return undefined;
  if (/your_|YOUR_|example|placeholder/i.test(key)) return undefined;
  // Browser Maps JavaScript keys are AIza… — anything else is not usable on web.
  if (!key.startsWith('AIza')) return undefined;
  return key;
}

export function formatGeocodedAddress(place: Location.LocationGeocodedAddress): string {
  if (place.formattedAddress?.trim()) return place.formattedAddress.trim();
  const street = [place.streetNumber, place.street].filter(Boolean).join(' ').trim();
  const named = place.name && !street.includes(place.name) ? place.name : null;
  return [named, street, place.district, place.subregion, place.city, place.region, place.postalCode, place.country]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(', ');
}

export async function reverseLabel(
  latitude: number,
  longitude: number,
): Promise<{ label: string; address?: string }> {
  try {
    const results = await Location.reverseGeocodeAsync({ latitude, longitude });
    const formatted = results[0] ? formatGeocodedAddress(results[0]) : '';
    if (formatted) return { label: formatted, address: formatted };
  } catch {
    // Reverse geocode is best-effort — coords still ship with the order.
  }

  if (Platform.OS === 'web') {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (response.ok) {
        const json = (await response.json()) as { display_name?: string };
        if (json.display_name) return { label: json.display_name, address: json.display_name };
      }
    } catch {
      // Ignore network / CORS failures.
    }
  }

  return { label: 'Pinned drop-off' };
}

export async function readDeviceLocation(): Promise<{ pin: DeliveryPin; address?: string }> {
  const servicesOn = await Location.hasServicesEnabledAsync();
  if (!servicesOn) {
    throw new Error('Turn on Location Services, or pin the drop-off on the map instead.');
  }

  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission was denied. Pin the drop-off on the map instead.');
  }

  const last = await Location.getLastKnownPositionAsync();
  const freshEnough =
    last && Date.now() - last.timestamp < 90_000
      ? last
      : await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
  const { latitude, longitude, accuracy } = freshEnough.coords;
  const geo = await reverseLabel(latitude, longitude);
  const label = geo.label === 'Pinned drop-off' ? 'Current location' : geo.label;

  return {
    pin: {
      latitude,
      longitude,
      label,
      source: 'gps',
      accuracyMeters: typeof accuracy === 'number' ? accuracy : undefined,
    },
    address: geo.address,
  };
}
