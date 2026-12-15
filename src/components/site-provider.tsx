"use client";

import { createContext, use, useEffect, useRef } from "react";
import type { SiteInfo } from "@/lib/settings";
import { clearAccountState, summarize, useAuth, useCart, useWishlist, type CartSummary } from "@/lib/store";
import { syncCartAction } from "@/app/(shop)/_actions/cart";
import { getSessionAction } from "@/app/(shop)/_actions/auth";

const SiteContext = createContext<SiteInfo | null>(null);

export function SiteProvider({ site, children }: { site: SiteInfo; children: React.ReactNode }) {
  return (
    <SiteContext value={site}>
      <CartSync maxQty={site.maxQtyPerItem} />
      <SessionSync />
      {children}
    </SiteContext>
  );
}

export function useSite(): SiteInfo {
  const site = use(SiteContext);
  if (!site) throw new Error("useSite must be used inside <SiteProvider>");
  return site;
}

export function useCartSummary(): CartSummary & { hydrated: boolean } {
  const items = useCart((s) => s.items);
  const hydrated = useCart((s) => s.hydrated);
  const { freeShippingThreshold } = useSite();
  return { ...summarize(items, freeShippingThreshold), hydrated };
}

/** Once per visit: refreshes cart snapshots (price, stock, name) from the database. */
function CartSync({ maxQty }: { maxQty: number }) {
  const hydrated = useCart((s) => s.hydrated);
  const done = useRef(false);

  useEffect(() => {
    if (!hydrated || done.current) return;
    done.current = true;
    const ids = useCart.getState().items.map((i) => i.id);
    if (!ids.length) return;
    syncCartAction(ids)
      .then((fresh) => useCart.getState().sync(fresh, maxQty))
      .catch(() => {
        // keep the local snapshot; prices are re-checked when the order is placed
      });
  }, [hydrated, maxQty]);

  return null;
}

/**
 * Once per visit: asks the server who is signed in. Pages stay static and cacheable;
 * the header, hearts and checkout read the result from the auth / wishlist stores.
 */
function SessionSync() {
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    getSessionAction()
      .then(({ user, wishlist }) => {
        const before = useAuth.getState().user;
        if (user) {
          useWishlist.getState().setIds(wishlist);
          useAuth.getState().setUser(user);
        } else if (before) {
          // the session ended (expired, logged out on another device): forget its data here
          clearAccountState();
        } else {
          useAuth.getState().setUser(null);
        }
      })
      .catch(() => {
        // offline: keep the last known state
      });
  }, []);

  return null;
}
