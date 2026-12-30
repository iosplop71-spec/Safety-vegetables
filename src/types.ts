export interface Category {
  id: string;
  name: string;
  nameKm: string;
  icon?: string;
}

export interface Subcategory {
  id: string;
  name: string;
  nameKm: string;
  categoryId: string;
}

export interface Product {
  id: string;
  name: string;
  nameKm: string;
  category: string;
  subcategory: string;
  priceRiel: number;
  unit: string;
  imageFile: string;
  inStock: boolean;
}

export interface ProductOption {
  id: string;
  groupId: string;
  name: string;
  nameKm: string;
  priceDeltaRiel: number;
  inStock: boolean;
  sortOrder: number;
}

export interface ProductOptionGroup {
  id: string;
  productId: string;
  name: string;
  nameKm: string;
  required: boolean;
  sortOrder: number;
  options: ProductOption[];
}

export interface SelectedOption {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceDeltaRiel: number;
}

export interface BasketLine {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export type PaymentMethod = 'khqr' | 'cod';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export type SpeedTier = 'saver' | 'standard' | 'priority';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  nameKm: string;
  unit: string;
  unitPriceRiel: number;
  quantity: number;
  imageFile: string;
  note: string;
  selectedOptions: SelectedOption[];
}

export type PinSource = 'gps' | 'map' | 'preset';

export interface DeliveryPin {
  latitude: number;
  longitude: number;
  label: string;
  source?: PinSource;
  accuracyMeters?: number;
}

export interface DeliveryDetails {
  deliverToSomeoneElse: boolean;
  address: string;
  pin: DeliveryPin;
  recipientName: string;
  recipientPhone: string;
  instructions: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  pin: DeliveryPin;
  isDefault: boolean;
}

export interface Promo {
  code: string;
  description: string;
  kind: 'percent' | 'fixed';
  value: number;
  minSubtotalRiel: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  title: string;
  detail: string;
}

export interface Order {
  id: string;
  publicId: string;
  createdAt: string;
  items: CartItem[];
  delivery: DeliveryDetails;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  speedTier: SpeedTier;
  promoCode: string | null;
  discountRiel: number;
  subtotalRiel: number;
  deliveryFeeRiel: number;
  totalRiel: number;
  status: OrderStatus;
  driverId: string | null;
  timeline: OrderStatusEvent[];
}

export interface PlaceOrderInput {
  delivery: DeliveryDetails;
  paymentMethod: PaymentMethod;
  speedTier: SpeedTier;
  promoCode?: string | null;
}

export interface Profile {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  avatarUrl: string | null;
  tiktokUserId: string | null;
  tiktokUsername: string | null;
}
