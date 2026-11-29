"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { productMap, type Product } from "./data/products";

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */

export type CartItem = { id: number; qty: number };

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  add: (id: number, qty?: number) => void;
  remove: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  setOpen: (open: boolean) => void;
};

const maxFor = (id: number) => Math.max(1, Math.min(productMap.get(id)?.stock ?? 1, 10));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      hydrated: false,
      add: (id, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === id);
          const items = existing
            ? s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + qty, maxFor(id)) } : i))
            : [...s.items, { id, qty: Math.min(qty, maxFor(id)) }];
          return { items };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, maxFor(id)) } : i)),
        })),
      clear: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    {
      name: "vihan-cart",
      partialize: (s) => ({ items: s.items }),
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useCart.setState({ hydrated: true });
      },
    },
  ),
);

export const FREE_SHIPPING_THRESHOLD = 1_500_000;

export type CartLine = { product: Product; qty: number; lineTotal: number; lineOriginal: number };

export type CartSummary = {
  lines: CartLine[];
  count: number;
  /** sum of original prices */
  subtotal: number;
  /** total discount amount */
  discount: number;
  /** payable for goods (without shipping) */
  total: number;
  freeShippingLeft: number;
  freeShippingProgress: number;
};

export function summarize(items: CartItem[]): CartSummary {
  const lines: CartLine[] = [];
  for (const item of items) {
    const product = productMap.get(item.id);
    if (!product) continue;
    lines.push({
      product,
      qty: item.qty,
      lineTotal: product.finalPrice * item.qty,
      lineOriginal: product.price * item.qty,
    });
  }
  const subtotal = lines.reduce((s, l) => s + l.lineOriginal, 0);
  const total = lines.reduce((s, l) => s + l.lineTotal, 0);
  return {
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal,
    discount: subtotal - total,
    total,
    freeShippingLeft: Math.max(0, FREE_SHIPPING_THRESHOLD - total),
    freeShippingProgress: Math.min(100, Math.round((total / FREE_SHIPPING_THRESHOLD) * 100)),
  };
}

export function useCartSummary(): CartSummary & { hydrated: boolean } {
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  return { ...summarize(items), hydrated };
}

/* ------------------------------------------------------------------ */
/* Checkout                                                            */
/* ------------------------------------------------------------------ */

export type ShippingMethod = { id: string; title: string; desc: string; price: number; eta: string };

export const shippingMethods: ShippingMethod[] = [
  { id: "post", title: "پست پیشتاز", desc: "ارسال به سراسر ایران", price: 65_000, eta: "۳ تا ۵ روز کاری" },
  { id: "tipax", title: "تیپاکس", desc: "ارسال سریع به مراکز استان‌ها", price: 95_000, eta: "۱ تا ۳ روز کاری" },
  { id: "courier", title: "پیک ویهان (ویژه گرگان)", desc: "تحویل در همان روز", price: 40_000, eta: "امروز تا ۴ ساعت" },
];

export type PaymentMethod = { id: string; title: string; desc: string };

export const paymentMethods: PaymentMethod[] = [
  { id: "online", title: "پرداخت اینترنتی", desc: "درگاه امن بانکی با تمام کارت‌های شتاب" },
  { id: "snapppay", title: "پرداخت قسطی اسنپ‌پی", desc: "در ۴ قسط، بدون کارمزد" },
  { id: "card", title: "کارت به کارت", desc: "ارسال رسید پس از ثبت سفارش" },
];

export type CheckoutInfo = {
  firstName: string;
  lastName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  note: string;
  shipping: string;
};

export type Order = {
  number: string;
  createdAt: string;
  info: CheckoutInfo;
};

type CheckoutState = {
  order: Order | null;
  setOrder: (order: Order) => void;
  reset: () => void;
};

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      order: null,
      setOrder: (order) => set({ order }),
      reset: () => set({ order: null }),
    }),
    { name: "vihan-checkout", skipHydration: true },
  ),
);

export function shippingCost(methodId: string, goodsTotal: number): number {
  if (goodsTotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return shippingMethods.find((m) => m.id === methodId)?.price ?? shippingMethods[0].price;
}

/* ------------------------------------------------------------------ */
/* Auth (mock)                                                         */
/* ------------------------------------------------------------------ */

type AuthState = {
  phone: string | null;
  login: (phone: string) => void;
  logout: () => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      phone: null,
      login: (phone) => set({ phone }),
      logout: () => set({ phone: null }),
    }),
    { name: "vihan-auth", skipHydration: true },
  ),
);

/* ------------------------------------------------------------------ */
/* Wishlist                                                            */
/* ------------------------------------------------------------------ */

type WishlistState = {
  ids: number[];
  toggle: (id: number) => void;
};

export const useWishlist = create<WishlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((i) => i !== id) : [...s.ids, id] })),
    }),
    { name: "vihan-wishlist", skipHydration: true },
  ),
);

export function rehydrateStores() {
  void useCart.persist.rehydrate();
  void useCheckout.persist.rehydrate();
  void useAuth.persist.rehydrate();
  void useWishlist.persist.rehydrate();
}
