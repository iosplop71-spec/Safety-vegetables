import type { DeliveryPin, OrderStatus, SpeedTier } from '../types';

export const STORE_LOCATION = { latitude: 11.5564, longitude: 104.9282 };

export const DEFAULT_DROPOFF = { latitude: 11.5588, longitude: 104.9310 };

export const STORE_PIN: DeliveryPin = {
  latitude: STORE_LOCATION.latitude,
  longitude: STORE_LOCATION.longitude,
  label: 'KSV Market, Phnom Penh',
};

export const DROP_PINS: DeliveryPin[] = [
  { latitude: 11.5621, longitude: 104.9214, label: 'BKK1, near Independence Monument', source: 'preset' },
  { latitude: 11.5418, longitude: 104.9162, label: 'Toul Tom Poung (Russian Market)', source: 'preset' },
  { latitude: 11.5766, longitude: 104.8889, label: 'Sen Sok, near Aeon Mall 2', source: 'preset' },
  { latitude: 11.5489, longitude: 104.9376, label: 'Chamkarmon, Street 308', source: 'preset' },
];

export const DEFAULT_CHECKOUT_PIN: DeliveryPin = {
  latitude: DEFAULT_DROPOFF.latitude,
  longitude: DEFAULT_DROPOFF.longitude,
  label: 'Near KSV Market',
  source: 'preset',
};

type LatLng = {
  latitude?: number | string | null;
  longitude?: number | string | null;
};

export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const dist = R * c;
  return Number.isFinite(dist) ? Number(dist.toFixed(1)) : 0;
}

export function resolveDropoff(pin?: LatLng | null): { latitude: number; longitude: number } {
  const lat = Number(pin?.latitude) || DEFAULT_DROPOFF.latitude;
  const lng = Number(pin?.longitude) || DEFAULT_DROPOFF.longitude;
  return { latitude: lat, longitude: lng };
}

/** Two-point helper; prefer `distanceFromStore` for delivery quotes. */
export function distanceKm(from: LatLng, to: LatLng): number {
  const start = resolveDropoff(from);
  const end = resolveDropoff(to);
  return getDistanceKm(start.latitude, start.longitude, end.latitude, end.longitude);
}

/** Old quote used 1.0 / 0.25-per-km as dollar-like units. Products are riel (~4000៛ per unit). */
export const DELIVERY_RIEL_PER_UNIT = 4000;
export const PRIORITY_SURCHARGE_RIEL = Math.round(0.75 * DELIVERY_RIEL_PER_UNIT);

export function quoteDelivery(pin?: LatLng | null): { distanceKm: number; deliveryFee: number } {
  const { latitude, longitude } = resolveDropoff(pin);
  const km = getDistanceKm(STORE_LOCATION.latitude, STORE_LOCATION.longitude, latitude, longitude);
  const units = km <= 3 ? 1.0 : Number((1.0 + (km - 3) * 0.25).toFixed(2));
  const deliveryFee = Math.round(units * DELIVERY_RIEL_PER_UNIT);
  return { distanceKm: km, deliveryFee };
}

export function calculateDeliveryFee(pin?: LatLng | null): number {
  return quoteDelivery(pin).deliveryFee;
}

export function distanceFromStore(pin?: LatLng | null): number {
  return quoteDelivery(pin).distanceKm;
}

export const SPEED_TIERS: { id: SpeedTier; label: string; hint: string }[] = [
  { id: 'saver', label: 'Saver', hint: 'Longer window · 25% off delivery' },
  { id: 'standard', label: 'Standard', hint: 'Usual KSV delivery' },
  { id: 'priority', label: 'Priority', hint: 'Packed first · +3,000៛ delivery' },
];

export function applySpeedTier(fee: number, tier: SpeedTier = 'standard'): number {
  if (tier === 'saver') return Math.round(fee * 0.75);
  if (tier === 'priority') return fee + PRIORITY_SURCHARGE_RIEL;
  return fee;
}

export function quoteOrderTotal(
  subtotal: number,
  pin?: LatLng | null,
  options?: { speedTier?: SpeedTier; discountRiel?: number },
): { distanceKm: number; deliveryFee: number; discountRiel: number; total: number } {
  const { distanceKm: km, deliveryFee: baseFee } = quoteDelivery(pin);
  const deliveryFee = applySpeedTier(baseFee, options?.speedTier ?? 'standard');
  const discountRiel = Math.max(0, options?.discountRiel ?? 0);
  return {
    distanceKm: km,
    deliveryFee,
    discountRiel,
    total: Number((subtotal + deliveryFee - discountRiel).toFixed(2)),
  };
}

export const STATUS_FLOW: OrderStatus[] = ['pending', 'preparing', 'out_for_delivery', 'delivered'];

export const STATUS_COPY: Record<OrderStatus, { title: string; detail: string; badge: string }> = {
  pending: {
    title: 'Pending',
    detail: 'Order received',
    badge: 'Received',
  },
  preparing: {
    title: 'Preparing',
    detail: 'Store is packing your items',
    badge: 'Packing',
  },
  out_for_delivery: {
    title: 'Out for Delivery',
    detail: 'Driver is on the way',
    badge: 'On the way',
  },
  delivered: {
    title: 'Delivered',
    detail: 'Arrived at destination',
    badge: 'Arrived',
  },
  cancelled: {
    title: 'Cancelled',
    detail: 'This order was cancelled',
    badge: 'Cancelled',
  },
};

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = STATUS_FLOW.indexOf(status);
  return index >= 0 && index < STATUS_FLOW.length - 1 ? STATUS_FLOW[index + 1] : null;
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatPin(pin: DeliveryPin): string {
  return `${pin.latitude.toFixed(5)}, ${pin.longitude.toFixed(5)}`;
}

export function isUsablePin(pin: DeliveryPin): boolean {
  return Number.isFinite(pin.latitude) && Number.isFinite(pin.longitude);
}

export function pinWasShared(pin: DeliveryPin): boolean {
  return pin.source === 'gps' || pin.source === 'map';
}
