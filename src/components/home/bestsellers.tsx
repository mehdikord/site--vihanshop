"use client";

import { Flame } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { CarouselArrows, ProductCarousel, useCarouselNav } from "@/components/product/product-carousel";
import { SectionHeading } from "@/components/shared/section-heading";
import type { ProductSummary as Product } from "@/lib/types";

export function Bestsellers({ products }: { products: Product[] }) {
  const { api, setApi, canPrev, canNext, progress } = useCarouselNav();

  return (
    <section className="relative overflow-hidden py-20 md:py-28">
      <span className="pointer-events-none absolute -end-40 top-10 -z-10 size-[30rem] rounded-full bg-sand/70 blur-3xl" />
      <div className="container-x">
        <SectionHeading
          eyebrow={
            <>
              <Flame className="size-3.5" /> محبوب مشتری‌ها
            </>
          }
          title="پرفروش‌ترین‌های ویهان"
          description="محصولاتی که بیشترین سفارش و بهترین امتیاز را از خریداران گرفته‌اند."
          href="/products?sort=bestselling"
        >
          <CarouselArrows api={api} canPrev={canPrev} canNext={canNext} />
        </SectionHeading>

        <AnimatedContent distance={60} duration={1} threshold={0.1}>
          <ProductCarousel products={products} ranked setApi={setApi} />
        </AnimatedContent>

        <div className="mx-auto mt-10 h-1.5 w-48 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
          <div
            className="h-full origin-right rounded-full bg-coral transition-transform duration-200"
            style={{ transform: `scaleX(${0.18 + progress * 0.82})` }}
          />
        </div>
      </div>
    </section>
  );
}
