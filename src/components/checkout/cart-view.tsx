"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, BadgePercent, PartyPopper, ShieldCheck, ShoppingBag, Trash2, Truck, Undo2 } from "lucide-react";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { ProductCard } from "@/components/product/product-card";
import { useCartSummary, useSite } from "@/components/site-provider";
import { MAX_QTY_PER_ITEM, useCart } from "@/lib/store";
import type { ProductSummary } from "@/lib/types";
import { formatNumber, formatPrice, toFa } from "@/lib/format";
import { CheckoutSteps } from "./steps";

gsap.registerPlugin(useGSAP);

export function CartView({ picks }: { picks: ProductSummary[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const { lines, count, subtotal, discount, total, freeShippingThreshold, freeShippingLeft, freeShippingProgress, hydrated } = useCartSummary();
  const maxQty = useSite().maxQtyPerItem;

  useGSAP(
    () => {
      if (!hydrated) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-line]", { y: 40, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" });
        gsap.from("[data-summary]", { x: -40, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.15, clearProps: "transform,opacity" });
      });
    },
    { dependencies: [hydrated], scope },
  );

  if (!hydrated) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto h-14 max-w-2xl animate-pulse rounded-full bg-muted" />
        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_24rem]">
          <div className="h-80 animate-pulse rounded-[2rem] bg-muted" />
          <div className="h-80 animate-pulse rounded-[2rem] bg-muted" />
        </div>
      </div>
    );
  }

  if (count === 0) {
    const suggestions = picks.filter((p) => p.stock > 0 || p.isSample).slice(0, 4);
    return (
      <div className="container-x py-12 md:py-20">
        <div className="relative mx-auto flex max-w-2xl flex-col items-center overflow-hidden rounded-[2.5rem] bg-milk px-6 py-16 text-center shadow-[0_30px_80px_-50px_rgba(31,25,21,0.5)]">
          <span className="absolute -start-16 -top-16 size-48 rounded-full bg-coral-soft blur-2xl" />
          <span className="absolute -bottom-20 -end-10 size-56 rounded-full bg-sand blur-2xl" />
          <span className="animate-floaty relative grid size-32 place-items-center rounded-full bg-coral-soft">
            <ShoppingBag className="size-14 text-coral" strokeWidth={1.4} />
          </span>
          <h1 className="relative mt-8 text-3xl font-black text-ink">سبد خرید شما خالی است</h1>
          <p className="relative mt-3 max-w-md text-sm leading-8 text-muted-foreground">
            هنوز محصولی به سبدتان اضافه نکرده‌اید. از میان صدها قطعه‌ی دوست‌داشتنی، خانه‌تان را زیباتر کنید.
          </p>
          <Link
            href="/products"
            className="group relative mt-7 inline-flex h-14 items-center gap-2.5 rounded-full bg-coral px-9 text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink"
          >
            شروع خرید
            <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>

        <h2 className="mt-20 text-2xl font-black text-ink">پرفروش‌ترین‌ها را از دست ندهید</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
          {suggestions.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={scope} className="container-x py-10 md:py-14">
      <CheckoutSteps current={1} />

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4 md:mt-14">
        <div>
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-black leading-tight tracking-tight text-ink">سبد خرید</h1>
          <p className="mt-1 text-sm text-muted-foreground">{toFa(count)} کالا در سبد شما قرار دارد</p>
        </div>
        <button
          type="button"
          onClick={clear}
          className="flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-muted-foreground transition hover:bg-coral/10 hover:text-coral"
        >
          <Trash2 className="size-4" /> خالی کردن سبد
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:gap-8">
        <div className="space-y-4">
          {/* free shipping */}
          {freeShippingThreshold > 0 && (
          <div data-line className="relative overflow-hidden rounded-[1.75rem] bg-ink p-5 text-white md:px-7">
            <span className="absolute -start-10 -top-14 size-40 rounded-full bg-coral/70 blur-3xl" />
            <p className="relative flex items-center gap-2 text-sm font-bold">
              {freeShippingLeft > 0 ? (
                <>
                  <Truck className="size-5 text-apricot" />
                  <span>
                    با <b className="text-apricot">{formatPrice(freeShippingLeft)}</b> خرید بیشتر، ارسال سفارش شما رایگان می‌شود.
                  </span>
                </>
              ) : (
                <>
                  <PartyPopper className="size-5 text-apricot" />
                  <span>
                    عالی! ارسال این سفارش برای شما <b className="text-apricot">رایگان</b> است.
                  </span>
                </>
              )}
            </p>
            <div className="relative mt-4 h-2.5 rounded-full bg-milk/15">
              <div
                className="absolute inset-y-0 start-0 rounded-full bg-gradient-to-l from-apricot to-coral transition-[width] duration-700"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
            <div className="relative mt-2 flex justify-between text-[0.7rem] text-white/60">
              <span>۰</span>
              <span>{formatPrice(freeShippingThreshold)}</span>
            </div>
          </div>
          )}

          {lines.map(({ product, qty, lineTotal, lineOriginal }) => (
            <article
              key={product.id}
              data-line
              className="group relative flex gap-4 rounded-[2rem] bg-milk p-3 shadow-[0_14px_44px_-30px_rgba(31,25,21,0.45)] md:gap-6 md:p-4"
            >
              <Link href={`/products/${product.slug}`} className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-[1.5rem] bg-muted md:w-40">
                <Image
                  src={product.image || "/categories/images/dinnerware.webp"}
                  alt={product.name}
                  fill
                  sizes="160px"
                  className="object-cover transition duration-700 group-hover:scale-110"
                />
                {product.discount > 0 && (
                  <span className="absolute start-2 top-2 rounded-full bg-coral px-2 py-0.5 text-xs font-extrabold text-white">{toFa(product.discount)}٪</span>
                )}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col py-1 md:py-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-muted-foreground">{product.categoryName}</span>
                    <h2 className="mt-0.5 line-clamp-2 text-base font-extrabold leading-7 text-ink md:text-lg">
                      <Link href={`/products/${product.slug}`} className="hover:text-coral">
                        {product.name}
                      </Link>
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(product.id)}
                    aria-label={`حذف ${product.name}`}
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-muted-foreground transition hover:bg-coral hover:text-white"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {product.stock > 0 && product.stock <= qty && (
                    <span className="rounded-full bg-coral/10 px-2.5 py-1 font-bold text-coral">آخرین موجودی</span>
                  )}
                  {product.stock <= 0 && <span className="rounded-full bg-ink px-2.5 py-1 font-bold text-white">ناموجود شد</span>}
                  <span className="hidden items-center gap-1 rounded-full bg-sand px-2.5 py-1 font-semibold text-ink sm:inline-flex">
                    <ShieldCheck className="size-3.5" /> ضمانت سلامت
                  </span>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                  <QuantityStepper value={qty} max={Math.max(1, Math.min(product.stock, maxQty, MAX_QTY_PER_ITEM))} removable onChange={(v) => setQty(product.id, v)} />
                  <div className="text-end leading-tight">
                    {product.discount > 0 && <span className="text-xs text-muted-foreground line-through">{formatNumber(lineOriginal)}</span>}
                    <p className="text-xl font-black text-ink">
                      {formatNumber(lineTotal)} <span className="text-xs font-normal text-muted-foreground">تومان</span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}

          <Link href="/products" className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-ink transition hover:bg-ink/5">
            <Undo2 className="size-4" /> ادامه‌ی خرید
          </Link>
        </div>

        {/* summary */}
        <aside data-summary className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-[2rem] bg-milk p-6 shadow-[0_24px_70px_-40px_rgba(31,25,21,0.55)] md:p-7">
            <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-apricot via-coral to-ink" />
            <h2 className="text-lg font-black text-ink">خلاصه سفارش</h2>
            <dl className="mt-5 space-y-3.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">قیمت کالاها ({toFa(count)})</dt>
                <dd className="font-bold text-ink">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-ink">
                  <dt className="flex items-center gap-1.5 font-semibold">
                    <BadgePercent className="size-4" /> تخفیف کالاها
                  </dt>
                  <dd className="font-bold">{formatPrice(discount)}−</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">هزینه ارسال</dt>
                <dd className="font-bold text-ink">{freeShippingLeft === 0 ? <span className="text-ink">رایگان</span> : "در مرحله بعد"}</dd>
              </div>
              <div className="flex items-end justify-between border-t-2 border-dashed border-border pt-4">
                <dt className="font-extrabold text-ink">جمع سبد خرید</dt>
                <dd className="text-2xl font-black text-ink">
                  {formatNumber(total)} <span className="text-xs font-normal text-muted-foreground">تومان</span>
                </dd>
              </div>
            </dl>

            {discount > 0 && (
              <p className="mt-4 rounded-2xl bg-sand px-4 py-3 text-center text-xs font-bold text-ink">
                🎉 شما در این خرید {formatPrice(discount)} سود کرده‌اید
              </p>
            )}

            <Link
              href="/checkout"
              className="group mt-5 flex h-14 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink"
            >
              ادامه و تکمیل اطلاعات
              <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
            </Link>

            <ul className="mt-5 grid grid-cols-3 gap-2 text-center text-[0.68rem] font-semibold text-muted-foreground">
              <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-cream py-3">
                <ShieldCheck className="size-5 text-ink" /> پرداخت امن
              </li>
              <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-cream py-3">
                <Truck className="size-5 text-ink" /> ارسال سریع
              </li>
              <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-cream py-3">
                <Undo2 className="size-5 text-ink" /> ضمانت سلامت
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
