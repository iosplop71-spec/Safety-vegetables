import type { CartItem, SelectedOption } from '../types';
import { parseSelectedOptions } from './mappers';

export const GUEST_CART_KEY = 'ksv-guest-cart';

export type StoredGuestLine = {
  id: string;
  productId: string;
  quantity: number;
  note: string;
  selectedOptions: SelectedOption[];
};

export function isGuestCartId(id: string): boolean {
  return id.startsWith('guest-');
}

export function toStoredGuestCart(cart: CartItem[]): StoredGuestLine[] {
  return cart.filter((item) => isGuestCartId(item.id)).map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    note: item.note,
    selectedOptions: item.selectedOptions,
  }));
}

export function parseStoredGuestCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const lines: CartItem[] = [];
    for (const row of parsed) {
      if (!row || typeof row !== 'object') continue;
      const item = row as Record<string, unknown>;
      const id = String(item.id ?? '');
      const productId = String(item.productId ?? '');
      const quantity = Number(item.quantity);
      if (!isGuestCartId(id) || !productId || !Number.isFinite(quantity) || quantity <= 0) continue;
      lines.push({
        id,
        productId,
        name: '',
        nameKm: '',
        unit: '',
        unitPriceRiel: 0,
        quantity,
        imageFile: '',
        note: String(item.note ?? ''),
        selectedOptions: parseSelectedOptions(item.selectedOptions),
      });
    }
    return lines;
  } catch {
    return [];
  }
}
