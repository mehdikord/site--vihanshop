"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, Gift, PartyPopper, Plus, ShoppingBag, Truck, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { MAX_QTY_PER_ITEM, useCart } from "@/lib/store";
import { useCartSummary, useSite } from "@/components/site-provider";
import { toCartProduct, type ProductSummary } from "@/lib/types";
import { formatNumber, formatPrice, toFa } from "@/lib/format";

gsap.registerPlugin(useGSAP);

export function CartDrawer({ suggestions: suggestionsPool }: { suggestions: ProductSummary[] }) {
  const isOpen = useCart((s) => s.isOpen);
  const setOpen = useCart((s) => s.setOpen);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const add = useCart((s) => s.add);
  const { lines, count, subtotal, discount, total, freeShippingLeft, freeShippingProgress } = useCartSummary();
  const maxQty = useSite().maxQtyPerItem;
  const scope = useRef<HTMLDivElement>(null);

  const suggestions = suggestionsPool
    .filter((p) => p.stock > 0 && !lines.some((l) => l.product.id === p.id))
    .slice(0, 4);

  useGSAP(
    () => {
      if (!isOpen) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-cart-anim]", {
          x: -36,
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
          stagger: 0.06,
          delay: 0.12,
          clearProps: "transform,opacity",
        });
      });
      return () => mm.revert();
    },
    { dependencies: [isOpen], scope },
  );

  const close = () => setOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="gap-0 overflow-hidden border-0 bg-cream p-0 shadow-2xl data-[side=left]:w-full data-[side=left]:sm:max-w-[27.5rem] sm:rounded-r-[2.25rem]"
      >
        <div ref={scope} className="flex h-full flex-col">
          {/* header */}
          <div className="relative overflow-hidden bg-ink px-6 pb-6 pt-6 text-white">
            <span className="absolute -start-10 -top-12 size-40 rounded-full bg-coral/90 blur-2xl" />
            <span className="absolute -bottom-16 end-6 size-36 rounded-full bg-apricot/50 blur-2xl" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-milk/15 backdrop-blur">
                  <ShoppingBag className="size-6" />
                </span>
                <div>
                  <SheetTitle className="text-lg font-extrabold text-white">سبد خرید شما</SheetTitle>
                  <SheetDescription className="text-xs text-white/70">
                    {count > 0 ? `${toFa(count)} کالا در سبد` : "هنوز چیزی انتخاب نکرده‌اید"}
                  </SheetDescription>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="بستن سبد خرید"
                className="grid size-10 place-items-center rounded-full bg-milk/15 transition hover:rotate-90 hover:bg-milk hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </div>

            {count > 0 && (
              <div className="relative mt-5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-white/90">
                  {freeShippingLeft > 0 ? (
                    <>
                      <Truck className="size-4 text-apricot" />
                      فقط <b className="text-apricot">{formatPrice(freeShippingLeft)}</b> تا ارسال رایگان!
                    </>
                  ) : (
                    <>
                      <PartyPopper className="size-4 text-apricot" />
                      تبریک! ارسال سفارش شما <b className="text-apricot">رایگان</b> شد.
                    </>
                  )}
                </p>
                <div className="relative mt-2.5 h-2 rounded-full bg-milk/15">
                  <div
                    className="absolute inset-y-0 start-0 rounded-full bg-gradient-to-l from-apricot to-coral transition-[width] duration-700 ease-out"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                  <span
                    className="absolute top-1/2 grid size-6 -translate-y-1/2 translate-x-1/2 place-items-center rounded-full bg-apricot text-ink shadow transition-[inset-inline-start] duration-700 ease-out"
                    style={{ insetInlineStart: `${freeShippingProgress}%` }}
                  >
                    <Truck className="size-3.5 -scale-x-100" />
                  </span>
                </div>
              </div>
            )}
          </div>

          {count === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
              <div className="relative">
                <span className="absolute inset-0 animate-ping rounded-full bg-coral/15" />
                <span className="relative grid size-28 place-items-center rounded-full bg-coral-soft">
                  <ShoppingBag className="size-12 text-coral" strokeWidth={1.5} />
                </span>
              </div>
              <h3 className="mt-2 text-xl font-extrabold text-ink">سبد خرید شما خالی است</h3>
              <p className="text-sm leading-7 text-muted-foreground">
                کلی محصول دوست‌داشتنی منتظر شماست؛ از پرفروش‌ترین‌ها شروع کنید.
              </p>
              <Link
                href="/products"
                onClick={close}
                className="mt-2 inline-flex h-12 items-center gap-2 rounded-full bg-coral px-7 text-sm font-bold text-white transition hover:bg-coral-dark"
              >
                مشاهده محصولات
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {lines.map(({ product, qty, lineTotal }) => (
                  <div
                    key={product.id}
                    data-cart-anim
                    className="group flex gap-3 rounded-3xl bg-milk p-2.5 shadow-[0_6px_24px_-16px_rgba(31,25,21,0.35)]"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={close}
                      className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-muted"
                    >
                      {product.image && <Image src={product.image} alt={product.name} fill sizes="96px" className="object-cover" />}
                      {product.discount > 0 && (
                        <span className="absolute start-1.5 top-1.5 rounded-full bg-coral px-1.5 py-0.5 text-[0.65rem] font-extrabold text-white">
                          {toFa(product.discount)}٪
                        </span>
                      )}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col py-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${product.slug}`}
                          onClick={close}
                          className="line-clamp-2 text-sm font-bold leading-6 text-ink hover:text-coral"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(product.id)}
                          aria-label={`حذف ${product.name}`}
                          className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-coral/10 hover:text-coral"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
                        {product.categoryName}
                      </span>
                      <div className="mt-auto flex items-end justify-between pt-2">
                        <QuantityStepper
                          size="sm"
                          value={qty}
                          max={Math.min(product.stock, maxQty, MAX_QTY_PER_ITEM)}
                          removable
                          onChange={(v) => setQty(product.id, v)}
                        />
                        <span className="text-sm font-extrabold text-ink">
                          {formatNumber(lineTotal)} <span className="text-[0.65rem] font-normal text-muted-foreground">تومان</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {suggestions.length > 0 && (
                  <div data-cart-anim className="pt-3">
                    <p className="mb-2.5 flex items-center gap-1.5 px-1 text-xs font-bold text-ink">
                      <Gift className="size-4 text-coral" />
                      شاید این‌ها را هم بپسندید
                    </p>
                    <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
                      {suggestions.map((p) => (
                        <div key={p.id} className="flex w-36 shrink-0 flex-col rounded-2xl bg-milk p-2">
                          <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                            {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="144px" className="object-cover" />}
                            <button
                              type="button"
                              onClick={() => add(toCartProduct(p))}
                              aria-label={`افزودن ${p.name} به سبد`}
                              className="absolute bottom-1.5 start-1.5 grid size-8 place-items-center rounded-full bg-milk text-ink shadow transition hover:bg-coral hover:text-white active:scale-90"
                            >
                              <Plus className="size-4" />
                            </button>
                          </div>
                          <p className="mt-2 line-clamp-1 text-xs font-bold text-ink">{p.name}</p>
                          <p className="text-[0.7rem] font-semibold text-coral">{formatPrice(p.finalPrice)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* footer */}
              <div className="relative rounded-t-[2rem] bg-milk px-6 pb-6 pt-5 shadow-[0_-12px_40px_-20px_rgba(31,25,21,0.3)]">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <dt>جمع کالاها</dt>
                    <dd>{formatPrice(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between font-semibold text-ink">
                      <dt>سود شما از این خرید</dt>
                      <dd>{formatPrice(discount)}</dd>
                    </div>
                  )}
                  <div className="flex items-end justify-between border-t border-dashed border-border pt-3">
                    <dt className="font-bold text-ink">مبلغ قابل پرداخت</dt>
                    <dd className="text-xl font-extrabold text-ink">
                      {formatNumber(total)} <span className="text-xs font-normal text-muted-foreground">تومان</span>
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 grid grid-cols-[1fr_auto] gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={close}
                    className="group flex h-13 items-center justify-center gap-2 rounded-full bg-coral text-sm font-extrabold text-white shadow-lg shadow-coral/30 transition hover:bg-coral-dark"
                  >
                    تکمیل خرید
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={close}
                    className="flex h-13 items-center justify-center rounded-full border-2 border-ink px-5 text-sm font-bold text-ink transition hover:bg-ink hover:text-white"
                  >
                    مشاهده سبد
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
