"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { setWishlistAction } from "@/app/(shop)/users/actions";
import type { SessionUser } from "./account";
import type { CartProduct, ShippingOption } from "./types";

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */

/**
 * The cart keeps a small product snapshot per line so the drawer renders instantly.
 * Snapshots are refreshed from the database when the site loads (see CartSync), and
 * the server recomputes every price and stock check when the order is placed.
 */
export type CartItem = { id: number; qty: number; product: CartProduct };

/** hard ceiling per cart line; the shop setting `maxQtyPerItem` (≤ this) is the effective limit */
export const MAX_QTY_PER_ITEM = 50;

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  add: (product: CartProduct, qty?: number) => void;
  remove: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  /** replaces product snapshots with fresh data; drops products that no longer exist */
  sync: (fresh: CartProduct[], limit?: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  setOpen: (open: boolean) => void;
};

const maxFor = (p: CartProduct) => Math.max(1, Math.min(p.stock, MAX_QTY_PER_ITEM));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      hydrated: false,
      add: (product, qty = 1) =>
        set((s) => {
          if (product.stock <= 0) return s;
          const existing = s.items.find((i) => i.id === product.id);
          const items = existing
            ? s.items.map((i) => (i.id === product.id ? { ...i, product, qty: Math.min(i.qty + qty, maxFor(product)) } : i))
            : [...s.items, { id: product.id, product, qty: Math.min(qty, maxFor(product)) }];
          return { items };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items: qty <= 0 ? s.items.filter((i) => i.id !== id) : s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, maxFor(i.product)) } : i)),
        })),
      sync: (fresh, limit = MAX_QTY_PER_ITEM) =>
        set((s) => {
          const byId = new Map(fresh.map((p) => [p.id, p]));
          const items = s.items
            .filter((i) => byId.has(i.id) && byId.get(i.id)!.stock > 0)
            .map((i) => {
              const product = byId.get(i.id)!;
              return { ...i, product, qty: Math.max(1, Math.min(i.qty, maxFor(product), limit)) };
            });
          return { items };
        }),
      clear: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    {
      name: "vihan-cart-v2",
      partialize: (s) => ({ items: s.items }),
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useCart.setState({ hydrated: true });
      },
    },
  ),
);

export type CartLine = { product: CartProduct; qty: number; lineTotal: number; lineOriginal: number };

export type CartSummary = {
  lines: CartLine[];
  count: number;
  /** sum of original prices */
  subtotal: number;
  /** total discount amount */
  discount: number;
  /** payable for goods (without shipping) */
  total: number;
  freeShippingThreshold: number;
  freeShippingLeft: number;
  freeShippingProgress: number;
};

export function summarize(items: CartItem[], freeShippingThreshold: number): CartSummary {
  const lines: CartLine[] = items.map((item) => ({
    product: item.product,
    qty: item.qty,
    lineTotal: item.product.finalPrice * item.qty,
    lineOriginal: item.product.price * item.qty,
  }));
  const subtotal = lines.reduce((s, l) => s + l.lineOriginal, 0);
  const total = lines.reduce((s, l) => s + l.lineTotal, 0);
  return {
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal,
    discount: subtotal - total,
    total,
    freeShippingThreshold,
    freeShippingLeft: freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - total) : 0,
    freeShippingProgress: freeShippingThreshold > 0 ? Math.min(100, Math.round((total / freeShippingThreshold) * 100)) : 100,
  };
}

/* ------------------------------------------------------------------ */
/* Checkout                                                            */
/* ------------------------------------------------------------------ */

/** What the buyer chose on the checkout page (the address itself is read again on the server). */
export type CheckoutInfo = {
  firstName: string;
  lastName: string;
  phone: string;
  addressId: number;
  /** display copy of the chosen address for the invoice preview */
  address: { province: string; city: string; address: string; postalCode: string };
  note: string;
  shipping: string;
};

type CheckoutState = {
  info: CheckoutInfo | null;
  setInfo: (info: CheckoutInfo) => void;
  reset: () => void;
};

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      info: null,
      setInfo: (info) => set({ info }),
      reset: () => set({ info: null }),
    }),
    { name: "vihan-checkout-v3", skipHydration: true },
  ),
);

export function shippingCost(method: ShippingOption | undefined, goodsTotal: number, freeShippingThreshold: number): number {
  if (!method) return 0;
  if (freeShippingThreshold > 0 && goodsTotal >= freeShippingThreshold) return 0;
  return method.price;
}

/* ------------------------------------------------------------------ */
/* Auth (the server session is the source of truth; see SessionSync)   */
/* ------------------------------------------------------------------ */

type AuthState = {
  /** last known signed-in customer (kept locally so the header renders instantly) */
  user: SessionUser | null;
  /** true once the session was confirmed with the server during this visit */
  checked: boolean;
  setUser: (user: SessionUser | null) => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      checked: false,
      setUser: (user) => set({ user, checked: true }),
    }),
    { name: "vihan-auth-v2", skipHydration: true, partialize: (s) => ({ user: s.user }) },
  ),
);

/** Clears everything that belongs to the signed-out account on this device. */
export function clearAccountState() {
  useAuth.getState().setUser(null);
  useWishlist.setState({ ids: [] });
  useCheckout.getState().reset();
}

/* ------------------------------------------------------------------ */
/* Wishlist                                                            */
/* ------------------------------------------------------------------ */

/**
 * Guests keep their wishlist on the device; it is merged into the account when they sign in.
 * For signed-in customers the list mirrors the `wishlists` table and changes are saved
 * optimistically (rolled back if the server refuses).
 */
type WishlistState = {
  ids: number[];
  toggle: (id: number) => void;
  setIds: (ids: number[]) => void;
};

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      setIds: (ids) => set({ ids }),
      toggle: (id) => {
        const liked = !get().ids.includes(id);
        set((s) => ({ ids: liked ? [id, ...s.ids] : s.ids.filter((i) => i !== id) }));
        if (liked) toast.success("به علاقه‌مندی‌ها اضافه شد", { id: `wish-${id}`, duration: 1800 });
        if (!useAuth.getState().user) return;
        setWishlistAction(id, liked)
          .then((res) => {
            if (res.ok) return;
            set((s) => ({ ids: liked ? s.ids.filter((i) => i !== id) : [id, ...s.ids] }));
            if (res.errors?.auth) useAuth.getState().setUser(null);
            toast.error(res.message);
          })
          .catch(() => {
            set((s) => ({ ids: liked ? s.ids.filter((i) => i !== id) : [id, ...s.ids] }));
            toast.error("ذخیره‌ی علاقه‌مندی ممکن نشد؛ اتصال اینترنت را بررسی کنید");
          });
      },
    }),
    { name: "vihan-wishlist", skipHydration: true, partialize: (s) => ({ ids: s.ids }) },
  ),
);

export function rehydrateStores() {
  void useCart.persist.rehydrate();
  void useCheckout.persist.rehydrate();
  void useAuth.persist.rehydrate();
  void useWishlist.persist.rehydrate();
}
