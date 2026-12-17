"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Plus, ShoppingBag } from "lucide-react";
import { toCartProduct, type ProductSummary as Product } from "@/lib/types";
import { useCart, useWishlist } from "@/lib/store";
import { cn } from "@/lib/utils";
import { toFa } from "@/lib/format";
import { DiscountBadge, Price, Rating } from "./price";
import { SampleBadge } from "./sample-badge";

export function ProductCard({
  product,
  rank,
  priority = false,
  className,
}: {
  product: Product;
  /** optional bestseller rank shown as a large numeral */
  rank?: number;
  priority?: boolean;
  className?: string;
}) {
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.openCart);
  const wished = useWishlist((s) => s.ids.includes(product.id));
  const toggleWish = useWishlist((s) => s.toggle);
  const soldOut = !product.isSample && product.stock === 0;

  const handleAdd = () => {
    if (soldOut || product.isSample) return;
    add(toCartProduct(product));
    openCart();
  };

  return (
    <article className={cn("group/card relative flex flex-col", className)}>
      <div className="relative">
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-square overflow-hidden rounded-2xl bg-muted"
          aria-label={product.isSample ? `${product.name} (نمونه)` : product.name}
        >
          {product.images[0] && <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 310px, (min-width: 768px) 33vw, 50vw"
            className={cn(
              "transition duration-700 ease-out group-hover/card:scale-[1.06]",
              product.isSample ? "object-cover" : "object-contain",
              soldOut && "opacity-60 grayscale",
            )}
          />}
          {product.images[1] && <Image
            src={product.images[1]}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1280px) 310px, 33vw"
            className="hidden object-contain opacity-0 transition-opacity duration-500 group-hover/card:opacity-100 md:block"
          />}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover/card:opacity-100" />

          <span className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
            {product.isSample && <SampleBadge />}
            <DiscountBadge discount={product.discount} />
            {product.isNew && !product.isSample && (
              <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-extrabold text-cream">جدید</span>
            )}
          </span>

          {rank !== undefined && (
            <span className="absolute -bottom-2 end-3 font-display text-[5.5rem] leading-none text-white [-webkit-text-stroke:7px_#1f1915] [paint-order:stroke_fill]">
              {toFa(rank)}
            </span>
          )}

          {soldOut && (
            <span className="absolute inset-x-3 bottom-3 rounded-full bg-ink/85 py-2 text-center text-xs font-bold text-white backdrop-blur">
              ناموجود
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          aria-pressed={wished}
          className={cn(
            "absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-milk/90 text-ink shadow-sm backdrop-blur transition hover:scale-110 active:scale-95",
            wished && "bg-coral text-white",
          )}
        >
          <Heart className={cn("size-[1.1rem]", wished && "fill-current")} />
        </button>

        {!soldOut && !product.isSample && (
          <>
            {/* desktop: slide-up bar */}
            <button
              type="button"
              onClick={handleAdd}
              className={cn(
                "absolute inset-x-3 bottom-3 hidden h-11 translate-y-4 items-center justify-center gap-2 rounded-full bg-milk text-sm font-bold text-ink opacity-0 shadow-lg transition-all duration-300 hover:bg-coral hover:text-white group-hover/card:translate-y-0 group-hover/card:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 md:flex",
                rank !== undefined && "end-auto w-[62%]",
              )}
            >
              <ShoppingBag className="size-4" />
              افزودن به سبد
            </button>
            {/* mobile: round button */}
            <button
              type="button"
              onClick={handleAdd}
              aria-label="افزودن به سبد خرید"
              className="absolute bottom-3 start-3 grid size-10 place-items-center rounded-full bg-milk text-ink shadow-md active:scale-90 md:hidden"
            >
              <Plus className="size-5" />
            </button>
          </>
        )}
      </div>

      <div className="mt-3.5 flex flex-1 flex-col gap-1.5 px-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.72rem] font-medium text-muted-foreground">{product.categoryName}</span>
          {!product.isSample && <Rating value={product.rating} />}
        </div>
        <h3 className="line-clamp-1 text-[0.95rem] font-bold text-ink transition-colors group-hover/card:text-coral">
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="mt-auto flex items-end justify-between pt-1">
          <Price price={product.price} finalPrice={product.finalPrice} discount={product.discount} />
          {product.color && (
            <span
              className="size-4 rounded-full border border-black/10 shadow-inner"
              style={{ background: product.color.hex }}
              title={product.color.name}
            />
          )}
        </div>
      </div>
    </article>
  );
}
