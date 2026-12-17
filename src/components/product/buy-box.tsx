"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Check, Heart, PackageCheck, Share2, ShieldCheck, ShoppingBag, Truck, Zap } from "lucide-react";
import { toast } from "sonner";
import { toCartProduct, type Product } from "@/lib/types";
import { MAX_QTY_PER_ITEM, useCart, useWishlist } from "@/lib/store";
import { useSite } from "@/components/site-provider";
import { formatNumber, formatPrice, toFa } from "@/lib/format";
import { paymentTerms } from "@/lib/payment";
import { cn } from "@/lib/utils";
import { Countdown } from "@/components/shared/countdown";
import { Price, Stars } from "./price";
import { QuantityStepper } from "./quantity-stepper";

export function BuyBox({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.openCart);
  const wished = useWishlist((s) => s.ids.includes(product.id));
  const toggleWish = useWishlist((s) => s.toggle);
  const site = useSite();
  const soldOut = product.isSample || product.stock <= 0;
  const lowStock = !soldOut && product.stock <= site.lowStockThreshold;
  const max = Math.min(product.stock, site.maxQtyPerItem, MAX_QTY_PER_ITEM);

  const handleAdd = () => {
    if (soldOut) return;
    add(toCartProduct(product), qty);
    openCart();
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("لینک محصول کپی شد");
    } catch {
      toast.error("کپی لینک ممکن نشد");
    }
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/products?category=${product.category}`}
          className="rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral transition hover:bg-coral hover:text-white"
        >
          {product.categoryName}
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleWish(product.id)}
            aria-pressed={wished}
            aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
            className={cn(
              "grid size-11 place-items-center rounded-full border-2 border-ink/10 text-ink transition hover:border-coral hover:text-coral",
              wished && "border-coral bg-coral text-white hover:text-white",
            )}
          >
            <Heart className={cn("size-5", wished && "fill-current")} />
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="اشتراک‌گذاری"
            className="grid size-11 place-items-center rounded-full border-2 border-ink/10 text-ink transition hover:border-ink"
          >
            <Share2 className="size-5" />
          </button>
        </div>
      </div>

      <h1 className="mt-4 text-[clamp(1.7rem,3.6vw,2.75rem)] font-black leading-[1.35] tracking-tight text-ink">{product.name}</h1>

      {!product.isSample && <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <a href="#reviews" className="flex items-center gap-2 font-bold text-ink hover:text-coral">
          <Stars value={product.rating} />
          {toFa(product.rating.toFixed(1))}
          <span className="font-normal text-muted-foreground">({toFa(product.reviewCount)} نظر)</span>
        </a>
        <span className="h-4 w-px bg-border" />
        <span className="text-muted-foreground">
          <b className="text-ink">{formatNumber(product.sold)}</b> فروش موفق
        </span>
      </div>}

      <p className="mt-5 text-[0.95rem] leading-8 text-ink/75">{product.short}</p>

      {/* price card */}
      <div className="relative mt-6 overflow-hidden rounded-[2rem] border border-border bg-milk p-5 md:p-6">
        {product.discount > 0 && <span className="absolute -end-8 -top-8 size-28 rounded-full bg-apricot/50 blur-2xl" />}
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <Price price={product.price} finalPrice={product.finalPrice} discount={product.discount} size="lg" />
            {product.discount > 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-ink/10 px-3 py-1 text-xs font-bold text-ink">
                <Zap className="size-3.5 fill-current" />
                {toFa(product.discount)}٪ تخفیف · {formatPrice(product.price - product.finalPrice)} سود شما
              </p>
            )}
          </div>
          {product.isDeal && product.dealEndsAt && !soldOut && (
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-[0.7rem] font-bold text-coral">پایان پیشنهاد شگفت‌انگیز</span>
              <Countdown deadline={product.dealEndsAt} />
            </div>
          )}
        </div>
        {!soldOut && (
          <Link href="/#installments" className="mt-4 block rounded-xl bg-coral-soft p-3 text-xs leading-6 text-coral-dark hover:underline">
            اسنپ‌پی: {paymentTerms("snapppay", site)}
            {site.pricingPolicy === "cashDiscount" && ` · ${paymentTerms("card", site)}`}
          </Link>
        )}

        {product.isSample ? (
          <div className="mt-5 rounded-2xl bg-coral-soft/60 p-4 text-sm leading-7 text-coral-dark">
            <strong>این محصول نمونه است و امکان خرید ندارد.</strong>
            <p>تصویر و قیمت فقط برای نمایش ویترین فروشگاه هستند.</p>
            <a href="/images/samples/credits.txt" target="_blank" rel="noopener noreferrer" className="text-xs underline underline-offset-4">منابع عکس‌های نمونه</a>
          </div>
        ) : (
          <>
            <div className="relative mt-5 flex flex-wrap items-center gap-4 border-t border-dashed border-border pt-5 text-sm">
              {product.color && (
              <span className="flex items-center gap-2 text-muted-foreground">
                رنگ:
                <span className="size-6 rounded-full border border-black/10 shadow-inner ring-2 ring-coral ring-offset-2" style={{ background: product.color.hex }} />
                <b className="text-ink">{product.color.name}</b>
              </span>
              )}
              {product.color && product.material && <span className="h-4 w-px bg-border" />}
              {product.material && (
                <span className="text-muted-foreground">
                  جنس: <b className="text-ink">{product.material}</b>
                </span>
              )}
              {!product.color && !product.material && product.brand && (
                <span className="text-muted-foreground">
                  برند: <b className="text-ink">{product.brand.name}</b>
                </span>
              )}
            </div>

            <p
              className={cn(
                "relative mt-4 flex items-center gap-2 text-sm font-bold",
                soldOut ? "text-muted-foreground" : lowStock ? "text-coral" : "text-ink",
              )}
            >
              <span className={cn("relative flex size-2.5", soldOut && "hidden")}>
                <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", lowStock ? "bg-coral" : "bg-ink")} />
                <span className={cn("relative inline-flex size-2.5 rounded-full", lowStock ? "bg-coral" : "bg-ink")} />
              </span>
              {soldOut ? "در حال حاضر ناموجود است" : lowStock ? `فقط ${toFa(product.stock)} عدد در انبار باقی مانده` : "موجود در انبار ویهان · آماده ارسال"}
            </p>

            <div className="relative mt-5 flex items-stretch gap-3">
              {!soldOut && <QuantityStepper value={qty} max={max} onChange={setQty} className="h-14 px-1.5" />}
              <button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                className="group flex h-14 flex-1 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink hover:shadow-ink/20 active:scale-[0.98] disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
              >
                <ShoppingBag className="size-5 transition-transform group-hover:-rotate-12" />
                {soldOut ? "ناموجود" : "افزودن به سبد خرید"}
              </button>
            </div>
          </>
        )}
      </div>

      {/* highlights */}
      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {product.features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-sm text-ink/85">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sand text-ink">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      {/* trust row */}
      {!product.isSample && <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { icon: Truck, label: "ارسال سریع", tone: "bg-sand" },
          { icon: BadgeCheck, label: "ضمانت اصالت", tone: "bg-sand" },
          { icon: ShieldCheck, label: "پرداخت امن", tone: "bg-sand" },
          { icon: PackageCheck, label: "بسته‌بندی ایمن", tone: "bg-sand" },
        ].map((t) => (
          <div key={t.label} className={cn("flex flex-col items-center gap-1.5 rounded-2xl py-3.5 text-center text-xs font-bold text-ink", t.tone)}>
            <t.icon className="size-5.5" strokeWidth={1.8} />
            {t.label}
          </div>
        ))}
      </div>}

      {/* mobile sticky bar */}
      {!soldOut && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-milk/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="leading-tight">
            {product.discount > 0 && <span className="text-xs text-muted-foreground line-through">{formatNumber(product.price)}</span>}
            <p className="text-lg font-black text-ink">
              {formatNumber(product.finalPrice)} <span className="text-[0.65rem] font-normal text-muted-foreground">تومان</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-coral text-sm font-extrabold text-white active:scale-[0.98]"
          >
            <ShoppingBag className="size-4.5" /> افزودن به سبد
          </button>
        </div>
      )}
    </div>
  );
}
