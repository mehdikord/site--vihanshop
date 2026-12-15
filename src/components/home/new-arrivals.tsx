import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/shared/section-heading";
import type { ProductSummary as Product } from "@/lib/types";

export function NewArrivals({ products }: { products: Product[] }) {
  return (
    <section className="container-x py-20 md:py-28">
      <SectionHeading
        eyebrow={
          <>
            <Sparkles className="size-3.5" /> تازه از راه رسیده
          </>
        }
        title="جدیدترین محصولات ویهان شاپ"
        description="آخرین قطعاتی که همین روزها به قفسه‌های فروشگاه اضافه شده‌اند."
        href="/products?sort=newest"
      />

      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1fr_2.1fr]">
        {/* editorial tile */}
        <AnimatedContent distance={70} duration={1} threshold={0.15} className="h-full">
          <Link
            href="/products?sort=newest"
            className="group relative isolate flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-[2.25rem] bg-ink p-7 text-white md:p-9"
          >
            <Image
              src="/images/banners/kitchen.webp"
              alt="آشپزخانه‌ای روشن با قفسه‌های ظروف"
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className="-z-10 object-cover transition duration-[1200ms] group-hover:scale-105"
            />
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
            <span className="mb-auto self-start rounded-full bg-coral px-3.5 py-1.5 text-xs font-extrabold text-white">کالکشن پاییز ۱۴۰۵</span>
            <h3 className="font-display text-4xl leading-tight md:text-5xl">
              آشپزخانه‌ای
              <br />
              که دلتان می‌خواهد
            </h3>
            <p className="mt-2 text-sm leading-7 text-white/85">ترکیب چوب، سرامیک و مس برای میز و آشپزخانه‌ای گرم و صمیمی.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold">
              کشف تازه‌ها
              <span className="grid size-9 place-items-center rounded-full bg-milk text-ink transition-transform group-hover:-translate-x-1.5">
                <ArrowLeft className="size-4" />
              </span>
            </span>
          </Link>
        </AnimatedContent>

        <AnimatedContent
          distance={70}
          duration={0.9}
          stagger={0.08}
          threshold={0.08}
          className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6"
        >
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </AnimatedContent>
      </div>
    </section>
  );
}
