import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { errorMessage } from '../lib/errors';
import {
  computePromoDiscount,
  mapCartItem,
  mapCategory,
  mapOption,
  mapOptionGroup,
  mapOrder,
  mapOrderItem,
  mapProduct,
  mapPromo,
  mapSavedAddress,
  mapSubcategory,
  mapTimeline,
  optionDelta,
  parseSelectedOptions,
} from '../lib/mappers';
import { presentOrderStatusAlert } from '../lib/push';
import { toE164 } from '../lib/phone';
import { GUEST_CART_KEY, isGuestCartId, parseStoredGuestCart, toStoredGuestCart } from '../lib/guestCart';
import { sessionStore } from '../lib/sessionStore';
import { getSupabase } from '../lib/supabase';
import { STATUS_COPY } from '../utils/delivery';
import type {
  CartItem,
  Category,
  Order,
  PlaceOrderInput,
  Product,
  ProductOptionGroup,
  Promo,
  SavedAddress,
  SelectedOption,
  Subcategory,
} from '../types';
import { CopyError } from '../lib/i18n';
import { useAuth } from './AuthContext';
import { useNetwork } from './NetworkContext';

const ALL_CATEGORY: Category = { id: 'all', name: 'All categories', nameKm: 'គ្រប់ប្រភេទ', icon: '🌿' };

function uniqueById<T extends { id: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    out.push(row);
  }
  return out;
}

function sameOptions(a: SelectedOption[], b: SelectedOption[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

type ShopContextValue = {
  catalogReady: boolean;
  catalogError: string | null;
  products: Product[];
  categories: Category[];
  subcategories: Subcategory[];
  optionGroups: ProductOptionGroup[];
  cart: CartItem[];
  orders: Order[];
  abaPayments: Order[];
  addresses: SavedAddress[];
  defaultAddress: SavedAddress | null;
  itemCount: number;
  subtotalRiel: number;
  getProduct: (id: string) => Product | undefined;
  getCategory: (id: string) => Category | undefined;
  getSubcategories: (categoryId: string) => Subcategory[];
  getOptionGroups: (productId: string) => ProductOptionGroup[];
  productHasOptions: (productId: string) => boolean;
  getQuantity: (productId: string) => number;
  refreshCatalog: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshAddresses: () => Promise<void>;
  addToCart: (
    productId: string,
    extras?: { quantity?: number; note?: string; selectedOptions?: SelectedOption[] },
  ) => Promise<void>;
  setQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  saveAddress: (input: Omit<SavedAddress, 'id'> & { id?: string }) => Promise<SavedAddress>;
  setDefaultAddress: (id: string) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  lookupPromo: (code: string, subtotal: number) => Promise<{ promo: Promo; discountRiel: number }>;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  cancelOrder: (orderId: string) => Promise<void>;
  confirmOrderPaid: (orderId: string) => Promise<void>;
  refreshAbaPayments: () => Promise<void>;
  reorder: (orderId: string) => Promise<{ added: number; skipped: number }>;
  wishlistIds: string[];
  isWished: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  getOrder: (id: string) => Order | undefined;
};

const ShopContext = createContext<ShopContextValue | null>(null);

function requireOnline(isOnline: boolean): void {
  if (!isOnline) {
    throw new Error(
      'No Internet Connection — KSV Market requires an active Wi-Fi or mobile data connection to sync prices, orders, and delivery status',
    );
  }
}

function mapOrderRow(row: Record<string, unknown>): Order {
  return mapOrder(
    row,
    ((row.order_items as Record<string, unknown>[]) ?? []).map(mapOrderItem),
    mapTimeline(row.order_status_events as Record<string, unknown>[]),
  );
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const { configured, session, isShopStaff } = useAuth();
  const { isOnline } = useNetwork();
  const userId = session?.user.id ?? null;

  const [catalogReady, setCatalogReady] = useState(!configured);
  const [catalogError, setCatalogError] = useState<string | null>(
    configured
      ? null
      : 'Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to a project-root .env (copy .env.example). See SETUP-SUPABASE.md, then npx expo start -c.',
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([ALL_CATEGORY]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [optionGroups, setOptionGroups] = useState<ProductOptionGroup[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [abaPayments, setAbaPayments] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const cartRef = useRef(cart);
  const previousUserId = useRef<string | null>(null);
  const [guestCartReady, setGuestCartReady] = useState(false);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    let cancelled = false;
    void sessionStore
      .getItem(GUEST_CART_KEY)
      .then((raw) => {
        if (cancelled) return;
        const stored = parseStoredGuestCart(raw);
        if (stored.length > 0) {
          setCart((current) => (current.length > 0 ? current : stored));
        }
      })
      .finally(() => {
        if (!cancelled) setGuestCartReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!guestCartReady || userId) return;
    const guest = toStoredGuestCart(cart);
    if (guest.length === 0) {
      void sessionStore.removeItem(GUEST_CART_KEY);
      return;
    }
    void sessionStore.setItem(GUEST_CART_KEY, JSON.stringify(guest));
  }, [cart, guestCartReady, userId]);

  const productMap = useMemo(() => new Map(products.map((item) => [item.id, item])), [products]);
  const categoryMap = useMemo(() => new Map(categories.map((item) => [item.id, item])), [categories]);

  const getProduct = useCallback((id: string) => productMap.get(id), [productMap]);
  const getCategory = useCallback((id: string) => categoryMap.get(id), [categoryMap]);

  const getSubcategories = useCallback(
    (categoryId: string) => {
      if (categoryId === 'all') return [];
      const scoped = uniqueById(subcategories.filter((item) => item.categoryId === categoryId));
      if (scoped.length === 0) return [];
      return [{ id: 'all', name: 'All', nameKm: 'ទាំងអស់', categoryId }, ...scoped];
    },
    [subcategories],
  );

  const getOptionGroups = useCallback(
    (productId: string) => optionGroups.filter((group) => group.productId === productId),
    [optionGroups],
  );

  const productHasOptions = useCallback(
    (productId: string) => optionGroups.some((group) => group.productId === productId),
    [optionGroups],
  );

  const refreshCatalog = useCallback(async () => {
    if (!configured) return;
    const supabase = getSupabase();
    const [cat, sub, prod, groups, opts] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('subcategories').select('*').order('sort_order'),
      supabase.from('products').select('*').order('name'),
      supabase.from('product_option_groups').select('*').order('sort_order'),
      supabase.from('product_options').select('*').order('sort_order'),
    ]);
    const firstError = cat.error ?? sub.error ?? prod.error ?? groups.error ?? opts.error;
    if (firstError) {
      setCatalogError(firstError.message);
      setCatalogReady(true);
      return;
    }
    const optionRows = uniqueById((opts.data ?? []).map((row) => mapOption(row as Record<string, unknown>)));
    const mappedCategories = uniqueById(
      (cat.data ?? [])
        .map((row) => mapCategory(row as Record<string, unknown>))
        .filter((item) => item.id !== 'all'),
    );
    setCategories([ALL_CATEGORY, ...mappedCategories]);
    setSubcategories(uniqueById((sub.data ?? []).map((row) => mapSubcategory(row as Record<string, unknown>))));
    setProducts(uniqueById((prod.data ?? []).map((row) => mapProduct(row as Record<string, unknown>))));
    setOptionGroups(
      uniqueById((groups.data ?? []).map((row) => mapOptionGroup(row as Record<string, unknown>, optionRows))),
    );
    setCatalogError(null);
    setCatalogReady(true);
  }, [configured]);

  const refreshCart = useCallback(async () => {
    if (!configured || !userId) return;
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at');
    if (error) throw error;
    setCart((data ?? []).map((row) => mapCartItem(row as Record<string, unknown>)));
  }, [configured, userId]);

  const loadOrder = useCallback(async (orderId: string): Promise<Order | null> => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), order_status_events(*)')
      .eq('id', orderId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const row = data as Record<string, unknown>;
    const items = ((row.order_items as Record<string, unknown>[]) ?? []).map(mapOrderItem);
    const timeline = mapTimeline(row.order_status_events as Record<string, unknown>[]);
    return mapOrder(row, items, timeline);
  }, []);

  const refreshOrders = useCallback(async () => {
    if (!configured || !userId) {
      setOrders([]);
      return;
    }
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), order_status_events(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    setOrders((data ?? []).map((row) => mapOrderRow(row as Record<string, unknown>)));
  }, [configured, userId]);

  const refreshAbaPayments = useCallback(async () => {
    if (!configured || !userId || !isShopStaff) {
      setAbaPayments([]);
      return;
    }
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*), order_status_events(*)')
        .eq('payment_method', 'khqr')
        .neq('status', 'cancelled')
        .order('created_at', { ascending: false })
        .limit(80);
      if (error) {
        setAbaPayments([]);
        return;
      }
      setAbaPayments((data ?? []).map((row) => mapOrderRow(row as Record<string, unknown>)));
    } catch {
      setAbaPayments([]);
    }
  }, [configured, isShopStaff, userId]);

  const refreshWishlist = useCallback(async () => {
    if (!configured || !userId) {
      setWishlistIds([]);
      return;
    }
    const supabase = getSupabase();
    const { data, error } = await supabase.from('wishlist_items').select('product_id').eq('user_id', userId);
    if (error) throw error;
    setWishlistIds([...new Set((data ?? []).map((row) => String(row.product_id)))]);
  }, [configured, userId]);

  const refreshAddresses = useCallback(async () => {
    if (!configured || !userId) {
      setAddresses([]);
      return;
    }
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('saved_addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false });
    if (error) throw error;
    setAddresses((data ?? []).map((row) => mapSavedAddress(row as Record<string, unknown>)));
  }, [configured, userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshCatalog();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshCatalog]);

  useEffect(() => {
    if (!guestCartReady) return;
    const timer = setTimeout(() => {
      const signedIn = Boolean(userId);
      const wasSignedIn = Boolean(previousUserId.current);
      const guestLines = cartRef.current.filter((item) => isGuestCartId(item.id));
      previousUserId.current = userId;

      void (async () => {
        if (signedIn && userId) {
          if (guestLines.length > 0) {
            const supabase = getSupabase();
            for (const item of guestLines) {
              const { error } = await supabase.from('cart_items').insert({
                user_id: userId,
                product_id: item.productId,
                quantity: item.quantity,
                note: item.note,
                selected_options: item.selectedOptions,
              });
              if (error && error.code !== '23505') throw error;
            }
            await sessionStore.removeItem(GUEST_CART_KEY);
          }
          await refreshCart();
        } else if (wasSignedIn && !signedIn) {
          setCart([]);
        }
      })().catch(() => {
        if (signedIn) void refreshCart().catch(() => setCart([]));
      });
      void refreshOrders().catch(() => setOrders([]));
      void refreshAbaPayments().catch(() => setAbaPayments([]));
      void refreshAddresses().catch(() => setAddresses([]));
      void refreshWishlist().catch(() => setWishlistIds([]));
    }, 0);
    return () => clearTimeout(timer);
  }, [guestCartReady, refreshAbaPayments, refreshAddresses, refreshCart, refreshOrders, refreshWishlist, userId]);

  const liveCart = useMemo(
    () =>
      cart.map((item) => {
        const product = productMap.get(item.productId);
        return product
          ? mapCartItem(
              {
                id: item.id,
                product_id: item.productId,
                quantity: item.quantity,
                note: item.note,
                selected_options: item.selectedOptions,
              },
              product,
            )
          : item;
      }),
    [cart, productMap],
  );

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabase();
    const catalog = supabase
      .channel('ksv-catalog')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
        const row = payload.new as Record<string, unknown> | null;
        if (payload.eventType === 'DELETE') {
          const old = payload.old as Record<string, unknown>;
          setProducts((current) => current.filter((item) => item.id !== String(old.id)));
          return;
        }
        if (!row?.id) return;
        const mapped = mapProduct(row);
        setProducts((current) => {
          const index = current.findIndex((item) => item.id === mapped.id);
          if (index === -1) return [...current, mapped];
          const next = current.slice();
          next[index] = mapped;
          return next;
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_options' }, () => {
        void refreshCatalog();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(catalog);
    };
  }, [configured, refreshCatalog]);

  useEffect(() => {
    if (!configured || !userId) return;
    const supabase = getSupabase();
    const personal = supabase
      .channel(`ksv-user-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cart_items', filter: `user_id=eq.${userId}` },
        () => {
          void refreshCart().catch(() => undefined);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${userId}` },
        (payload) => {
          const row = payload.new as Record<string, unknown> | null;
          const previous = payload.old as Record<string, unknown> | null;
          if (!row?.id) {
            void refreshOrders().catch(() => undefined);
            return;
          }
          const statusChanged =
            payload.eventType === 'UPDATE' &&
            previous?.status != null &&
            row.status != null &&
            String(previous.status) !== String(row.status);
          void loadOrder(String(row.id))
            .then((order) => {
              if (!order) return;
              setOrders((current) => {
                const index = current.findIndex((item) => item.id === order.id);
                if (index === -1) return [order, ...current];
                const next = current.slice();
                next[index] = { ...next[index], ...order, items: order.items, timeline: order.timeline };
                return next;
              });
              if (statusChanged) {
                const copy = STATUS_COPY[order.status];
                void presentOrderStatusAlert({
                  orderId: order.id,
                  publicId: order.publicId,
                  title: copy.title,
                  detail: copy.detail,
                });
              }
            })
            .catch(() => undefined);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'wishlist_items', filter: `user_id=eq.${userId}` },
        () => {
          void refreshWishlist().catch(() => undefined);
        },
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_status_events' }, (payload) => {
        const row = payload.new as Record<string, unknown> | null;
        if (!row?.order_id) return;
        void loadOrder(String(row.order_id))
          .then((order) => {
            if (!order) return;
            setOrders((current) => current.map((item) => (item.id === order.id ? order : item)));
          })
          .catch(() => undefined);
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(personal);
    };
  }, [configured, loadOrder, refreshCart, refreshOrders, refreshWishlist, userId]);

  const itemCount = useMemo(() => liveCart.reduce((sum, item) => sum + item.quantity, 0), [liveCart]);
  const subtotalRiel = useMemo(
    () => liveCart.reduce((sum, item) => sum + item.unitPriceRiel * item.quantity, 0),
    [liveCart],
  );

  const getQuantity = useCallback(
    (productId: string) =>
      liveCart.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0),
    [liveCart],
  );

  const addToCart = useCallback(
    async (
      productId: string,
      extras?: { quantity?: number; note?: string; selectedOptions?: SelectedOption[] },
    ) => {
      requireOnline(isOnline);
      const product = productMap.get(productId);
      if (!product) throw new Error('Product not found.');
      if (!product.inStock) throw new Error('This product is out of stock.');
      const quantity = extras?.quantity ?? 1;
      const note = extras?.note?.trim() ?? '';
      const selectedOptions = extras?.selectedOptions ?? [];
      if (!userId) {
        setCart((current) => {
          const match = current.find(
            (item) =>
              item.productId === productId && item.note === note && sameOptions(item.selectedOptions, selectedOptions),
          );
          if (match) {
            return current.map((item) =>
              item.id === match.id ? { ...item, quantity: item.quantity + quantity } : item,
            );
          }
          return [
            ...current,
            {
              id: `guest-${Date.now()}-${productId}`,
              productId,
              name: product.name,
              nameKm: product.nameKm,
              unit: product.unit,
              unitPriceRiel: product.priceRiel + optionDelta(selectedOptions),
              quantity,
              imageFile: product.imageFile,
              note,
              selectedOptions,
            },
          ];
        });
        return;
      }
      const supabase = getSupabase();
      const { data: rows, error: existingError } = await supabase
        .from('cart_items')
        .select('id, quantity, note, selected_options')
        .eq('user_id', userId)
        .eq('product_id', productId)
        .eq('note', note);
      if (existingError) throw existingError;
      const existing = (rows ?? []).find((row) =>
        sameOptions(parseSelectedOptions(row.selected_options), selectedOptions),
      );
      if (existing) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: Number(existing.quantity) + quantity })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('cart_items').insert({
          user_id: userId,
          product_id: productId,
          quantity,
          note,
          selected_options: selectedOptions,
        });
        if (error?.code === '23505') {
          await refreshCart();
          return;
        }
        if (error) throw error;
      }
      await refreshCart();
    },
    [isOnline, productMap, refreshCart, userId],
  );

  const removeFromCart = useCallback(
    async (cartItemId: string) => {
      if (isGuestCartId(cartItemId)) {
        setCart((current) => current.filter((item) => item.id !== cartItemId));
        return;
      }
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to update your basket.');
      const supabase = getSupabase();
      const { error } = await supabase.from('cart_items').delete().eq('id', cartItemId).eq('user_id', userId);
      if (error) throw error;
      await refreshCart();
    },
    [isOnline, refreshCart, userId],
  );

  const setQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      if (quantity <= 0) {
        await removeFromCart(cartItemId);
        return;
      }
      if (isGuestCartId(cartItemId)) {
        setCart((current) =>
          current.map((item) => (item.id === cartItemId ? { ...item, quantity } : item)),
        );
        return;
      }
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to update your basket.');
      const supabase = getSupabase();
      const { error } = await supabase.from('cart_items').update({ quantity }).eq('id', cartItemId).eq('user_id', userId);
      if (error) throw error;
      await refreshCart();
    },
    [isOnline, refreshCart, removeFromCart, userId],
  );

  const saveAddress = useCallback(
    async (input: Omit<SavedAddress, 'id'> & { id?: string }) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to save an address.');
      const supabase = getSupabase();
      if (input.isDefault) {
        await supabase.from('saved_addresses').update({ is_default: false }).eq('user_id', userId);
      }
      const payload = {
        user_id: userId,
        label: input.label,
        address: input.address,
        latitude: input.pin.latitude,
        longitude: input.pin.longitude,
        pin_label: input.pin.label,
        pin_source: input.pin.source ?? null,
        is_default: input.isDefault,
      };
      const query = input.id
        ? supabase.from('saved_addresses').update(payload).eq('id', input.id).eq('user_id', userId).select('*').single()
        : supabase.from('saved_addresses').insert(payload).select('*').single();
      const { data, error } = await query;
      if (error) throw error;
      await refreshAddresses();
      return mapSavedAddress(data as Record<string, unknown>);
    },
    [isOnline, refreshAddresses, userId],
  );

  const setDefaultAddress = useCallback(
    async (id: string) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to choose an address.');
      const supabase = getSupabase();
      await supabase.from('saved_addresses').update({ is_default: false }).eq('user_id', userId);
      const { error } = await supabase
        .from('saved_addresses')
        .update({ is_default: true })
        .eq('id', id)
        .eq('user_id', userId);
      if (error) throw error;
      await refreshAddresses();
    },
    [isOnline, refreshAddresses, userId],
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to remove an address.');
      const supabase = getSupabase();
      const { error } = await supabase.from('saved_addresses').delete().eq('id', id).eq('user_id', userId);
      if (error) throw error;
      await refreshAddresses();
    },
    [isOnline, refreshAddresses, userId],
  );

  const lookupPromo = useCallback(async (code: string, subtotal: number) => {
    requireOnline(isOnline);
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) throw new Error('Enter a promo code.');
    const supabase = getSupabase();
    const { data, error } = await supabase.from('promos').select('*').ilike('code', trimmed).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Promo code is not valid.');
    const promo = mapPromo(data as Record<string, unknown>);
    if (subtotal < promo.minSubtotalRiel) {
      throw new Error(`Spend at least ${promo.minSubtotalRiel}៛ to use ${promo.code}.`);
    }
    const discountRiel = computePromoDiscount(promo, subtotal);
    if (discountRiel <= 0) throw new Error('Promo code is not valid.');
    return { promo, discountRiel };
  }, [isOnline]);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to place an order.');
      const supabase = getSupabase();
      const { data, error } = await supabase.rpc('place_order', {
        p_payment_method: input.paymentMethod,
        p_speed_tier: input.speedTier,
        p_deliver_to_someone_else: input.delivery.deliverToSomeoneElse,
        p_address: input.delivery.address,
        p_latitude: input.delivery.pin.latitude,
        p_longitude: input.delivery.pin.longitude,
        p_pin_label: input.delivery.pin.label,
        p_pin_source: input.delivery.pin.source ?? null,
        p_recipient_name: input.delivery.recipientName,
        p_recipient_phone: toE164(input.delivery.recipientPhone) || input.delivery.recipientPhone,
        p_instructions: input.delivery.instructions,
        p_promo_code: input.promoCode?.trim() ? input.promoCode.trim() : null,
      });
      if (error) throw error;
      const payload = data as { id?: string } | string | null;
      const orderId = typeof payload === 'string' ? payload : payload?.id;
      if (!orderId) throw new Error('Order was not created.');
      await refreshCart();
      const order = await loadOrder(orderId);
      if (!order) throw new Error('Order was not created.');
      setOrders((current) => [order, ...current.filter((item) => item.id !== order.id)]);
      return order;
    },
    [isOnline, loadOrder, refreshCart, userId],
  );

  const getOrder = useCallback(
    (id: string) =>
      orders.find((item) => item.id === id || item.publicId === id) ??
      abaPayments.find((item) => item.id === id || item.publicId === id),
    [abaPayments, orders],
  );

  const confirmOrderPaid = useCallback(
    async (orderId: string) => {
      requireOnline(isOnline);
      if (!userId) throw new CopyError('signInShopPay');
      if (!isShopStaff) throw new CopyError('notShopStaff');
      const supabase = getSupabase();
      const { error } = await supabase.rpc('confirm_order_paid', { p_order_id: orderId });
      if (error) throw error;
      const markPaid = (current: Order[]) =>
        current.map((item) => (item.id === orderId ? { ...item, paymentStatus: 'paid' as const } : item));
      setAbaPayments(markPaid);
      setOrders(markPaid);
      await Promise.all([refreshAbaPayments(), refreshOrders()]);
    },
    [isOnline, isShopStaff, refreshAbaPayments, refreshOrders, userId],
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to cancel an order.');
      const supabase = getSupabase();
      const { error } = await supabase.rpc('cancel_order', { p_order_id: orderId });
      if (error) throw error;
      const order = await loadOrder(orderId);
      if (order) {
        setOrders((current) => current.map((item) => (item.id === order.id ? order : item)));
      } else {
        await refreshOrders();
      }
    },
    [isOnline, loadOrder, refreshOrders, userId],
  );

  const reorder = useCallback(
    async (orderId: string) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to reorder.');
      const order = orders.find((item) => item.id === orderId) ?? (await loadOrder(orderId));
      if (!order) throw new Error('Order not found.');
      let added = 0;
      let skipped = 0;
      for (const item of order.items) {
        const product = productMap.get(item.productId);
        if (!product || !product.inStock) {
          skipped += 1;
          continue;
        }
        try {
          await addToCart(item.productId, {
            quantity: item.quantity,
            note: item.note,
            selectedOptions: item.selectedOptions,
          });
          added += 1;
        } catch {
          skipped += 1;
        }
      }
      if (added === 0) throw new Error('None of those items are available to add.');
      return { added, skipped };
    },
    [addToCart, isOnline, loadOrder, orders, productMap, userId],
  );

  const isWished = useCallback((productId: string) => wishlistIds.includes(productId), [wishlistIds]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      requireOnline(isOnline);
      if (!userId) throw new Error('Sign in to save items.');
      const supabase = getSupabase();
      const wished = wishlistIds.includes(productId);
      setWishlistIds((current) =>
        wished ? current.filter((id) => id !== productId) : [...current, productId],
      );
      const query = wished
        ? supabase.from('wishlist_items').delete().eq('user_id', userId).eq('product_id', productId)
        : supabase.from('wishlist_items').insert({ user_id: userId, product_id: productId });
      const { error } = await query;
      if (error) {
        setWishlistIds((current) =>
          wished ? [...current, productId] : current.filter((id) => id !== productId),
        );
        throw error;
      }
    },
    [isOnline, userId, wishlistIds],
  );

  const defaultAddress = addresses.find((item) => item.isDefault) ?? addresses[0] ?? null;

  const value = useMemo<ShopContextValue>(
    () => ({
      catalogReady,
      catalogError,
      products,
      categories,
      subcategories,
      optionGroups,
      cart: liveCart,
      orders,
      abaPayments,
      addresses,
      defaultAddress,
      itemCount,
      subtotalRiel,
      getProduct,
      getCategory,
      getSubcategories,
      getOptionGroups,
      productHasOptions,
      getQuantity,
      refreshCatalog,
      refreshCart,
      refreshOrders,
      refreshAddresses,
      addToCart,
      setQuantity,
      removeFromCart,
      saveAddress,
      setDefaultAddress,
      deleteAddress,
      lookupPromo,
      placeOrder,
      cancelOrder,
      confirmOrderPaid,
      refreshAbaPayments,
      reorder,
      wishlistIds,
      isWished,
      toggleWishlist,
      getOrder,
    }),
    [
      abaPayments,
      addToCart,
      addresses,
      liveCart,
      cancelOrder,
      catalogError,
      catalogReady,
      categories,
      confirmOrderPaid,
      defaultAddress,
      deleteAddress,
      getCategory,
      getOptionGroups,
      getOrder,
      getProduct,
      getQuantity,
      getSubcategories,
      isWished,
      itemCount,
      lookupPromo,
      optionGroups,
      orders,
      placeOrder,
      productHasOptions,
      products,
      refreshAbaPayments,
      refreshAddresses,
      refreshCart,
      refreshCatalog,
      refreshOrders,
      removeFromCart,
      reorder,
      saveAddress,
      setDefaultAddress,
      setQuantity,
      subcategories,
      subtotalRiel,
      toggleWishlist,
      wishlistIds,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within ShopProvider');
  return context;
}

export function shopError(caught: unknown): string {
  return errorMessage(caught, 'Could not update the shop.');
}

export { paymentLabel, paymentStatusLabel } from '../lib/payment';
