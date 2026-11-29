"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Check, CreditCard, FileText, Landmark, Loader2, Lock, MapPin, Phone, Printer, Truck, User, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/layout/logo";
import { paymentMethods, shippingCost, shippingMethods, summarize, useCart, useCartSummary, useCheckout, type CartSummary, type Order } from "@/lib/store";
import { formatNumber, formatPrice, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CheckoutSteps } from "./steps";

gsap.registerPlugin(useGSAP);

const payIcons: Record<string, typeof CreditCard> = { online: CreditCard, snapppay: WalletCards, card: Landmark };

const faDate = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

type Paid = { summary: CartSummary; order: Order; payable: number; tracking: string; method: string };

export function InvoiceView() {
  const scope = useRef<HTMLDivElement>(null);
  const summary = useCartSummary();
  const order = useCheckout((s) => s.order);
  const [method, setMethod] = useState("online");
  const [state, setState] = useState<"idle" | "paying">("idle");
  const [paid, setPaid] = useState<Paid | null>(null);

  useGSAP(
    () => {
      if (!summary.hydrated) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (paid) {
          gsap
            .timeline()
            .from("[data-success-badge]", { scale: 0, rotation: -120, duration: 0.9, ease: "back.out(1.7)" })
            .from("[data-confetti]", { scale: 0, x: 0, y: 0, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.03 }, 0.15)
            .from("[data-success-item]", { y: 26, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }, 0.35);
        } else {
          gsap.from("[data-invoice]", { y: 60, opacity: 0, rotation: -1.5, duration: 0.9, ease: "power3.out", clearProps: "transform,opacity" });
          gsap.from("[data-pay]", { x: -40, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.2, clearProps: "transform,opacity" });
        }
      });
    },
    { dependencies: [summary.hydrated, !!paid], scope, revertOnUpdate: true },
  );

  if (!summary.hydrated) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto h-14 max-w-2xl animate-pulse rounded-full bg-muted" />
        <div className="mt-12 h-[30rem] animate-pulse rounded-[2rem] bg-muted" />
      </div>
    );
  }

  /* ---------------- success ---------------- */
  if (paid) {
    return (
      <div ref={scope} className="container-x py-12 md:py-20">
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[2.5rem] bg-milk px-6 py-14 text-center shadow-[0_40px_100px_-55px_rgba(31,25,21,0.6)] md:px-12">
          <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-apricot via-coral to-ink" />
          <div className="relative mx-auto size-28">
            {Array.from({ length: 14 }, (_, i) => {
              const angle = (i / 14) * Math.PI * 2;
              const r = 70 + (i % 3) * 22;
              return (
                <span
                  key={i}
                  data-confetti
                  className={cn("absolute left-1/2 top-1/2 size-2.5 rounded-full", ["bg-coral", "bg-apricot", "bg-ink", "bg-coral-soft"][i % 4], i % 2 && "rounded-sm")}
                  style={{ transform: `translate(${Math.cos(angle) * r}px, ${Math.sin(angle) * r}px)` }}
                />
              );
            })}
            <span data-success-badge className="relative grid size-28 place-items-center rounded-full bg-coral text-white shadow-2xl shadow-coral/40">
              <Check className="size-14" strokeWidth={3} />
            </span>
          </div>

          <h1 data-success-item className="mt-8 text-3xl font-black text-ink md:text-4xl">
            پرداخت با موفقیت انجام شد
          </h1>
          <p data-success-item className="mt-3 text-sm leading-8 text-muted-foreground md:text-base">
            {paid.order.info.firstName} عزیز، سفارش شما ثبت شد و به‌زودی بسته‌بندی و ارسال می‌شود. جزئیات از طریق پیامک برایتان
            ارسال خواهد شد.
          </p>

          <dl data-success-item className="mt-8 grid grid-cols-2 gap-3 text-start md:grid-cols-4">
            {[
              ["شماره سفارش", paid.order.number],
              ["کد رهگیری", paid.tracking],
              ["مبلغ پرداختی", `${formatNumber(paid.payable)} ت`],
              ["روش پرداخت", paymentMethods.find((m) => m.id === paid.method)?.title ?? ""],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-cream p-3.5">
                <dt className="text-[0.7rem] text-muted-foreground">{k}</dt>
                <dd className="mt-1 text-sm font-extrabold text-ink" dir="auto">
                  {toFa(v)}
                </dd>
              </div>
            ))}
          </dl>

          <div data-success-item className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-coral px-8 text-sm font-extrabold text-white transition hover:bg-ink">
              بازگشت به فروشگاه <ArrowLeft className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-13 items-center justify-center gap-2 rounded-full border-2 border-ink/15 px-8 text-sm font-bold text-ink transition hover:border-ink"
            >
              <Printer className="size-4" /> چاپ رسید
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- guards ---------------- */
  if (!order || summary.count === 0) {
    return (
      <div className="container-x flex flex-col items-center py-24 text-center">
        <span className="grid size-28 place-items-center rounded-full bg-coral-soft">
          <FileText className="size-12 text-coral" strokeWidth={1.5} />
        </span>
        <h1 className="mt-6 text-2xl font-black text-ink">هنوز فاکتوری برای نمایش وجود ندارد</h1>
        <p className="mt-2 text-sm text-muted-foreground">ابتدا سبد خرید و اطلاعات ارسال را تکمیل کنید.</p>
        <Link
          href={summary.count === 0 ? "/products" : "/checkout"}
          className="mt-6 inline-flex h-13 items-center gap-2 rounded-full bg-coral px-8 text-sm font-extrabold text-white hover:bg-ink"
        >
          {summary.count === 0 ? "مشاهده محصولات" : "تکمیل اطلاعات خرید"} <ArrowLeft className="size-4" />
        </Link>
      </div>
    );
  }

  const { info } = order;
  const shipMethod = shippingMethods.find((m) => m.id === info.shipping) ?? shippingMethods[0];
  const shipping = shippingCost(info.shipping, summary.total);
  const payable = summary.total + shipping;

  const pay = () => {
    setState("paying");
    window.setTimeout(() => {
      const snapshot = summarize(useCart.getState().items);
      setPaid({ summary: snapshot, order, payable, tracking: `TRK${String(Date.now()).slice(-9)}`, method });
      useCart.getState().clear();
      useCheckout.getState().reset();
      toast.success("پرداخت آزمایشی با موفقیت انجام شد");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 2200);
  };

  return (
    <div ref={scope} className="container-x py-10 md:py-14">
      <div className="print:hidden">
        <CheckoutSteps current={3} />
      </div>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4 md:mt-14 print:hidden">
        <div>
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-black leading-tight tracking-tight text-ink">فاکتور و پرداخت نهایی</h1>
          <p className="mt-1 text-sm text-muted-foreground">جزئیات سفارش را بررسی و روش پرداخت را انتخاب کنید.</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 bg-milk px-5 text-sm font-bold text-ink transition hover:border-ink"
        >
          <Printer className="size-4" /> چاپ فاکتور
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:gap-8">
        {/* invoice paper */}
        <article data-invoice className="relative rounded-[2rem] bg-milk shadow-[0_30px_90px_-50px_rgba(31,25,21,0.6)]">
          {/* header */}
          <header className="relative overflow-hidden rounded-t-[2rem] bg-ink p-6 text-white md:p-9">
            <span className="absolute -start-14 -top-20 size-56 rounded-full bg-coral/70 blur-3xl" />
            <span className="absolute -bottom-24 end-10 size-56 rounded-full bg-apricot/40 blur-3xl" />
            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div className="flex items-center gap-3">
                <LogoMark className="size-14" />
                <div>
                  <p className="font-display text-3xl leading-tight">ویهان شاپ</p>
                  <p className="text-xs text-white/60">فروشگاه اکسسوری و لوازم دکوراتیو خانه</p>
                </div>
              </div>
              <div className="text-start md:text-end">
                <p className="text-xs text-white/60">فاکتور فروش</p>
                <p dir="ltr" className="text-2xl font-black tracking-wide text-apricot md:text-3xl">
                  {toFa(order.number)}
                </p>
                <p className="mt-1 text-xs text-white/70">{faDate(order.createdAt)}</p>
              </div>
            </div>
          </header>

          {/* ticket notch */}
          <div className="relative h-0">
            <span className="absolute -start-3.5 -top-3.5 size-7 rounded-full bg-background" />
            <span className="absolute -end-3.5 -top-3.5 size-7 rounded-full bg-background" />
          </div>

          <div className="p-6 md:p-9">
            {/* parties */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.5rem] bg-cream p-5">
                <p className="flex items-center gap-2 text-xs font-extrabold text-coral">
                  <User className="size-4" /> گیرنده
                </p>
                <p className="mt-3 text-base font-black text-ink">
                  {info.firstName} {info.lastName}
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink/75">
                  <Phone className="size-4 shrink-0 text-muted-foreground" />
                  <span dir="ltr">{toFa(info.phone)}</span>
                </p>
                <p className="mt-2 flex gap-2 text-sm leading-7 text-ink/75">
                  <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" />
                  <span>
                    {info.province}، {info.city}، {info.address} — کد پستی {toFa(info.postalCode)}
                  </span>
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-cream p-5">
                <p className="flex items-center gap-2 text-xs font-extrabold text-ink">
                  <Truck className="size-4" /> ارسال
                </p>
                <p className="mt-3 text-base font-black text-ink">{shipMethod.title}</p>
                <p className="mt-2 text-sm text-ink/75">زمان تحویل: {shipMethod.eta}</p>
                <p className="mt-2 text-sm text-ink/75">
                  هزینه: <b className={shipping === 0 ? "text-ink" : "text-ink"}>{shipping === 0 ? "رایگان" : formatPrice(shipping)}</b>
                </p>
                {info.note && <p className="mt-2 text-sm leading-7 text-ink/75">توضیحات: {info.note}</p>}
              </div>
            </div>

            {/* items */}
            <div className="mt-7 overflow-hidden rounded-[1.5rem] border border-border">
              <div className="hidden grid-cols-[1fr_5rem_8rem_8rem] gap-3 bg-cream px-5 py-3 text-xs font-extrabold text-muted-foreground md:grid">
                <span>شرح کالا</span>
                <span className="text-center">تعداد</span>
                <span className="text-end">قیمت واحد</span>
                <span className="text-end">قیمت کل</span>
              </div>
              <ul>
                {summary.lines.map(({ product, qty, lineTotal }, i) => (
                  <li
                    key={product.id}
                    className={cn("grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 md:grid-cols-[1fr_5rem_8rem_8rem] md:px-5", i > 0 && "border-t border-border")}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">{toFa(i + 1)}</span>
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-1 text-sm font-bold text-ink">{product.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {product.color.name} · {product.material}
                          <span className="md:hidden"> · {toFa(qty)} عدد</span>
                        </span>
                      </span>
                    </span>
                    <span className="hidden text-center text-sm font-bold text-ink md:block">{toFa(qty)}</span>
                    <span className="hidden text-end text-sm text-ink/80 md:block">
                      {product.discount > 0 && <span className="block text-xs text-muted-foreground line-through">{formatNumber(product.price)}</span>}
                      {formatNumber(product.finalPrice)}
                    </span>
                    <span className="text-end text-sm font-extrabold text-ink">{formatNumber(lineTotal)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* totals */}
            <div className="mt-7 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div dir="ltr" aria-hidden="true" className="flex h-14 items-end gap-[3px] opacity-80">
                {Array.from(order.number + "VIHANSHOP").map((ch, i) => (
                  <span key={i} className="bg-ink" style={{ width: (ch.charCodeAt(0) % 3) + 1.5, height: `${60 + ((ch.charCodeAt(0) * 7) % 40)}%` }} />
                ))}
              </div>
              <dl className="w-full space-y-2.5 text-sm md:w-80">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">جمع کالاها</dt>
                  <dd className="font-bold text-ink">{formatPrice(summary.subtotal)}</dd>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-ink">
                    <dt className="font-semibold">تخفیف</dt>
                    <dd className="font-bold">{formatPrice(summary.discount)}−</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">هزینه ارسال</dt>
                  <dd className="font-bold text-ink">{shipping === 0 ? "رایگان" : formatPrice(shipping)}</dd>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-ink px-5 py-4 text-white">
                  <dt className="font-extrabold">مبلغ قابل پرداخت</dt>
                  <dd className="text-xl font-black text-apricot">
                    {formatNumber(payable)} <span className="text-xs font-normal text-white/70">تومان</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </article>

        {/* payment */}
        <aside data-pay className="lg:sticky lg:top-24 lg:self-start print:hidden">
          <div className="relative overflow-hidden rounded-[2rem] bg-milk p-6 shadow-[0_24px_70px_-40px_rgba(31,25,21,0.55)] md:p-7">
            <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-apricot via-coral to-ink" />
            <h2 className="text-lg font-black text-ink">روش پرداخت</h2>
            <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="روش پرداخت">
              {paymentMethods.map((m) => {
                const Icon = payIcons[m.id];
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMethod(m.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[1.25rem] border-2 p-3.5 text-start transition",
                      active ? "border-coral bg-coral/5" : "border-border hover:border-ink/30",
                    )}
                  >
                    <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl transition", active ? "bg-coral text-white" : "bg-cream text-ink")}>
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-ink">{m.title}</span>
                      <span className="block text-xs text-muted-foreground">{m.desc}</span>
                    </span>
                    <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition", active ? "border-coral bg-coral text-white" : "border-ink/15 text-transparent")}>
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-end justify-between border-t-2 border-dashed border-border pt-5">
              <span className="text-sm font-extrabold text-ink">قابل پرداخت</span>
              <span className="text-2xl font-black text-ink">
                {formatNumber(payable)} <span className="text-xs font-normal text-muted-foreground">تومان</span>
              </span>
            </div>

            <button
              type="button"
              onClick={pay}
              disabled={state === "paying"}
              className="group relative mt-5 flex h-15 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-ink text-base font-extrabold text-white shadow-xl shadow-ink/25 transition hover:bg-coral disabled:opacity-90"
            >
              {state === "paying" ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> در حال انتقال به درگاه…
                </>
              ) : (
                <>
                  <Lock className="size-5" /> پرداخت نهایی
                </>
              )}
              {state === "paying" && <span className="absolute inset-x-0 bottom-0 h-1 origin-right animate-[grow_2.2s_linear_forwards] bg-apricot" />}
            </button>
            <p className="mt-3 text-center text-[0.7rem] leading-5 text-muted-foreground">
              این یک پرداخت آزمایشی است و مبلغی از حساب شما کسر نمی‌شود.
            </p>
            <Link href="/checkout" className="mt-2 flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold text-muted-foreground hover:text-ink">
              <ArrowRight className="size-4" /> ویرایش اطلاعات ارسال
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
