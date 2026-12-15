"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Leaf, ShoppingBag, Zap } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { Countdown } from "@/components/shared/countdown";
import { SectionHeading } from "@/components/shared/section-heading";
import { toCartProduct, type ProductSummary as Product } from "@/lib/types";
import { useCart } from "@/lib/store";
import { formatNumber, toFa } from "@/lib/format";

function DealCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.openCart);
  // share of the available quantity that is already sold
  const soldPercent = product.sold + product.stock > 0 ? Math.round((product.sold / (product.sold + product.stock)) * 100) : 0;

  return (
    <article className="group relative flex flex-col rounded-[2rem] bg-milk p-2.5 text-ink transition-transform duration-500 hover:-translate-y-2">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden rounded-[1.5rem] bg-muted">
        {product.images[0] && (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 280px, 50vw"
            className="object-cover transition duration-700 group-hover:scale-110"
          />
        )}
        <span className="absolute start-2.5 top-2.5 flex items-center gap-1 rounded-full bg-coral px-3 py-1.5 text-sm font-black text-white shadow-lg shadow-coral/40">
          <Zap className="size-3.5 fill-current" />
          {toFa(product.discount)}٪
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
        <h3 className="line-clamp-1 text-sm font-extrabold md:text-base">
          <Link href={`/products/${product.slug}`} className="hover:text-coral">
            {product.name}
          </Link>
        </h3>

        <div className="mt-3">
          <div className="flex justify-between text-[0.7rem] font-semibold text-muted-foreground">
            <span>{toFa(soldPercent)}٪ فروخته شد</span>
            <span className="text-coral">فقط {toFa(product.stock)} عدد مانده</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-l from-apricot to-coral" style={{ width: `${soldPercent}%` }} />
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="leading-tight">
            <span className="text-xs text-muted-foreground line-through">{formatNumber(product.price)}</span>
            <p className="text-lg font-black">
              {formatNumber(product.finalPrice)} <span className="text-[0.65rem] font-normal text-muted-foreground">تومان</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              add(toCartProduct(product));
              openCart();
            }}
            aria-label={`افزودن ${product.name} به سبد خرید`}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-coral active:scale-90"
          >
            <ShoppingBag className="size-5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function Deals({ products }: { products: Product[] }) {
  // the section timer follows the deal that ends first
  const deadline =
    products
      .map((p) => p.dealEndsAt)
      .filter((d): d is string => !!d)
      .sort()[0] ?? null;

  if (products.length === 0) return null;

  return (
    <section className="px-3 md:px-5" id="deals">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-ink py-16 text-white md:rounded-[3.5rem] md:py-24">
        {/* glow blobs */}
        <span className="pointer-events-none absolute -start-32 -top-32 -z-10 size-[28rem] rounded-full bg-coral/45 blur-[110px]" />
        <span className="pointer-events-none absolute -bottom-40 end-0 -z-10 size-[30rem] rounded-full bg-apricot/25 blur-[120px]" />
        <span className="bg-dots pointer-events-none absolute inset-0 -z-10 opacity-40 invert" />

        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              light
              eyebrow={
                <>
                  <Zap className="size-3.5 fill-current" /> پیشنهاد مدت‌دار
                </>
              }
              title="شگفت‌انگیزهای ویهان"
              description="تخفیف‌های ویژه فقط تا پایان زمان‌سنج؛ موجودی این کالاها محدود است."
              className="mb-0 md:mb-0"
            />
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <span className="text-xs font-bold text-white/60">زمان باقی‌مانده تا پایان تخفیف</span>
              <Countdown variant="dark" deadline={deadline} />
            </div>
          </div>

          <AnimatedContent
            distance={80}
            duration={0.9}
            stagger={0.1}
            threshold={0.12}
            className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:gap-5 lg:grid-cols-4"
          >
            {products.map((p) => (
              <DealCard key={p.id} product={p} />
            ))}
          </AnimatedContent>

          {/* seasonal sale banner */}
          <AnimatedContent distance={60} duration={1} scale={0.97} threshold={0.2} className="mt-5 md:mt-6">
            <div className="relative grid overflow-hidden rounded-[2rem] bg-cream text-ink md:grid-cols-[1.25fr_1fr] md:rounded-[2.5rem]">
              <div className="relative z-10 flex flex-col items-start p-7 md:p-12">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-extrabold text-cream">
                  <Leaf className="size-3.5" /> تخفیف فصلی
                </span>
                <h3 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.15]">
                  جشنواره پاییزه <span className="text-coral">تا ۳۰٪</span>
                </h3>
                <p className="mt-2 max-w-md text-sm font-medium leading-7 text-ink/75 md:text-base md:leading-8">
                  خانه را برای شب‌های بلند پاییز آماده کنید؛ تخفیف ویژه روی گلدان، شمع، ماگ و ظروف سرامیکی منتخب.
                </p>
                <Link
                  href="/products?deal=1"
                  className="group mt-6 inline-flex h-13 items-center gap-2.5 rounded-full bg-ink px-7 text-sm font-extrabold text-white transition hover:bg-coral"
                >
                  خرید از جشنواره
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                </Link>
              </div>
              <div className="relative min-h-52 md:min-h-full">
                <Image
                  src="/images/banners/vases.webp"
                  alt="قفسه‌ای از گلدان‌های رنگارنگ"
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover md:[clip-path:ellipse(92%_100%_at_0%_50%)]"
                />
                <span className="animate-spin-slow absolute start-4 top-4 grid size-24 place-items-center rounded-full bg-coral text-center text-xs font-black leading-5 text-white shadow-xl md:-start-12 md:top-8 md:size-28 md:text-sm">
                  <span className="[animation:spin_18s_linear_infinite_reverse]">
                    فقط
                    <br />
                    این فصل
                  </span>
                </span>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}
