import type {
  CartItem,
  Category,
  DeliveryPin,
  Order,
  OrderStatus,
  OrderStatusEvent,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductOption,
  ProductOptionGroup,
  Profile,
  Promo,
  SavedAddress,
  SelectedOption,
  SpeedTier,
  Subcategory,
} from '../types';

export function num(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    nameKm: String(row.name_km ?? ''),
    category: String(row.category_id ?? ''),
    subcategory: String(row.subcategory_id ?? ''),
    priceRiel: num(row.price_riel),
    unit: String(row.unit ?? ''),
    imageFile: String(row.image_file ?? ''),
    inStock: Boolean(row.in_stock),
  };
}

export function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    nameKm: String(row.name_km ?? ''),
    icon: row.icon ? String(row.icon) : undefined,
  };
}

export function mapSubcategory(row: Record<string, unknown>): Subcategory {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    nameKm: String(row.name_km ?? ''),
    categoryId: String(row.category_id ?? ''),
  };
}

export function mapOption(row: Record<string, unknown>): ProductOption {
  return {
    id: String(row.id),
    groupId: String(row.group_id ?? ''),
    name: String(row.name ?? ''),
    nameKm: String(row.name_km ?? ''),
    priceDeltaRiel: num(row.price_delta_riel),
    inStock: row.in_stock !== false,
    sortOrder: num(row.sort_order),
  };
}

export function mapOptionGroup(
  row: Record<string, unknown>,
  options: ProductOption[],
): ProductOptionGroup {
  return {
    id: String(row.id),
    productId: String(row.product_id ?? ''),
    name: String(row.name ?? ''),
    nameKm: String(row.name_km ?? ''),
    required: row.required !== false,
    sortOrder: num(row.sort_order),
    options: options
      .filter((option) => option.groupId === String(row.id))
      .sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export function parseSelectedOptions(value: unknown): SelectedOption[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    return {
      groupId: String(row.groupId ?? ''),
      groupName: String(row.groupName ?? ''),
      optionId: String(row.optionId ?? ''),
      optionName: String(row.optionName ?? ''),
      priceDeltaRiel: num(row.priceDeltaRiel),
    };
  });
}

export function optionDelta(options: SelectedOption[]): number {
  return options.reduce((sum, option) => sum + option.priceDeltaRiel, 0);
}

export function mapCartItem(row: Record<string, unknown>, product?: Product | null): CartItem {
  const selectedOptions = parseSelectedOptions(row.selected_options);
  const base = product?.priceRiel ?? 0;
  return {
    id: String(row.id),
    productId: String(row.product_id ?? product?.id ?? ''),
    name: product?.name ?? '',
    nameKm: product?.nameKm ?? '',
    unit: product?.unit ?? '',
    unitPriceRiel: base + optionDelta(selectedOptions),
    quantity: num(row.quantity, 1),
    imageFile: product?.imageFile ?? '',
    note: String(row.note ?? ''),
    selectedOptions,
  };
}

export function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    fullName: String(row.full_name ?? ''),
    phone: row.phone ? String(row.phone) : null,
    email: row.email ? String(row.email) : null,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    tiktokUserId: row.tiktok_user_id ? String(row.tiktok_user_id) : null,
    tiktokUsername: row.tiktok_username ? String(row.tiktok_username) : null,
  };
}

export function mapSavedAddress(row: Record<string, unknown>): SavedAddress {
  const source = row.pin_source;
  return {
    id: String(row.id),
    label: String(row.label ?? 'Home'),
    address: String(row.address ?? ''),
    isDefault: Boolean(row.is_default),
    pin: {
      latitude: num(row.latitude),
      longitude: num(row.longitude),
      label: String(row.pin_label ?? ''),
      source: source === 'gps' || source === 'map' || source === 'preset' ? source : undefined,
    },
  };
}

export function mapPromo(row: Record<string, unknown>): Promo {
  const kind = row.kind === 'fixed' ? 'fixed' : 'percent';
  return {
    code: String(row.code ?? ''),
    description: String(row.description ?? ''),
    kind,
    value: num(row.value),
    minSubtotalRiel: num(row.min_subtotal_riel),
  };
}

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];
const PAYMENTS: PaymentMethod[] = ['cod', 'khqr'];
const SPEED: SpeedTier[] = ['saver', 'standard', 'priority'];
const PAY_STATUS: PaymentStatus[] = ['pending', 'paid', 'failed'];

function oneOf<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export function mapTimeline(rows: Record<string, unknown>[] | null | undefined): OrderStatusEvent[] {
  return (rows ?? [])
    .map((row) => ({
      status: oneOf(row.status, ORDER_STATUSES, 'pending'),
      at: String(row.at ?? new Date().toISOString()),
      title: String(row.title ?? ''),
      detail: String(row.detail ?? ''),
    }))
    .sort((a, b) => a.at.localeCompare(b.at));
}

export function mapOrderItem(row: Record<string, unknown>): CartItem {
  const selectedOptions = parseSelectedOptions(row.selected_options);
  return {
    id: String(row.id),
    productId: String(row.product_id ?? ''),
    name: String(row.name ?? ''),
    nameKm: String(row.name_km ?? ''),
    unit: String(row.unit ?? ''),
    unitPriceRiel: num(row.unit_price_riel),
    quantity: num(row.quantity, 1),
    imageFile: String(row.image_file ?? ''),
    note: String(row.note ?? ''),
    selectedOptions,
  };
}

export function mapOrder(
  row: Record<string, unknown>,
  items: CartItem[],
  timeline: OrderStatusEvent[],
): Order {
  const pin: DeliveryPin = {
    latitude: num(row.latitude),
    longitude: num(row.longitude),
    label: String(row.pin_label ?? ''),
    source:
      row.pin_source === 'gps' || row.pin_source === 'map' || row.pin_source === 'preset'
        ? row.pin_source
        : undefined,
  };
  return {
    id: String(row.id),
    publicId: String(row.public_id ?? row.id),
    createdAt: String(row.created_at ?? ''),
    items,
    delivery: {
      deliverToSomeoneElse: Boolean(row.deliver_to_someone_else),
      address: String(row.address ?? ''),
      pin,
      recipientName: String(row.recipient_name ?? ''),
      recipientPhone: String(row.recipient_phone ?? ''),
      instructions: String(row.instructions ?? ''),
    },
    paymentMethod: oneOf(row.payment_method, PAYMENTS, 'cod'),
    paymentStatus: oneOf(row.payment_status, PAY_STATUS, 'pending'),
    speedTier: oneOf(row.speed_tier, SPEED, 'standard'),
    promoCode: row.promo_code ? String(row.promo_code) : null,
    discountRiel: num(row.discount_riel),
    subtotalRiel: num(row.subtotal_riel),
    deliveryFeeRiel: num(row.delivery_fee_riel),
    totalRiel: num(row.total_riel),
    status: oneOf(row.status, ORDER_STATUSES, 'pending'),
    driverId: row.driver_id ? String(row.driver_id) : null,
    timeline,
  };
}

export function computePromoDiscount(promo: Promo, subtotal: number): number {
  if (subtotal < promo.minSubtotalRiel) return 0;
  const raw = promo.kind === 'percent' ? (subtotal * promo.value) / 100 : promo.value;
  return Math.min(subtotal, Number(raw.toFixed(2)));
}
