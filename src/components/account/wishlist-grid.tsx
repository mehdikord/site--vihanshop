"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/product/product-card";
import { toCartProduct, type ProductSummary } from "@/lib/types";
import { useAuth, useCart, useWishlist } from "@/lib/store";
import { toFa } from "@/lib/format";
import { EmptyState, Panel, buttonClass } from "./ui";

/**
 * Wishlist products rendered on the server, filtered by the live wishlist store so a
 * removed product disappears at once (the store saves the change to the account).
 */
export function WishlistGrid({ products }: { products: ProductSummary[] }) {
  const ids = useWishlist((s) => s.ids);
  // until the session is confirmed (and the store holds the account's list), show the server list as is
  const checked = useAuth((s) => s.checked);
  const visible = checked ? products.filter((p) => ids.includes(p.id)) : products;
  const available = visible.filter((p) => p.stock > 0);

  if (!visible.length) {
    return (
      <Panel>
        <EmptyState
          icon={Heart}
          title="فهرست علاقه‌مندی‌ها خالی است"
          text="روی قلب هر محصول بزنید تا این‌جا برای خریدهای بعدی نگه داشته شود."
          action={
            <Link href="/products" className={buttonClass.primary}>
              دیدن محصولات <ArrowLeft className="size-4" />
            </Link>
          }
        />
      </Panel>
    );
  }

  const addAll = () => {
    const cart = useCart.getState();
    for (const p of available) cart.add(toCartProduct(p));
    toast.success(`${toFa(available.length)} کالا به سبد خرید اضافه شد`);
    cart.openCart();
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-sand/60 px-4 py-3">
        <p className="text-sm text-ink/75">
          <b className="text-ink">{toFa(visible.length)}</b> کالا در فهرست شما{available.length < visible.length && <>؛ {toFa(visible.length - available.length)} مورد فعلاً ناموجود است</>}
        </p>
        {available.length > 0 && (
          <button type="button" onClick={addAll} className={buttonClass.dark + " h-10 px-4 text-xs"}>
            <ShoppingBag className="size-4" /> افزودن همه به سبد
          </button>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 2xl:grid-cols-4">
        <AnimatePresence initial={false}>
          {visible.map((p) => (
            <motion.li key={p.id} layout exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
              <ProductCard product={p} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
