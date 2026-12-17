"use client";

import Link from "next/link";
import { CarouselArrows, ProductCarousel, useCarouselNav } from "@/components/product/product-carousel";
import type { ProductSummary } from "@/lib/types";

export function Bestsellers({ products }: { products: ProductSummary[] }) {
  const { api, setApi, canPrev, canNext } = useCarouselNav();
  return (
    <section className="container-x py-8 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black md:text-2xl">پرفروش‌ترین‌ها</h2>
        <div className="flex items-center gap-3">
          <Link href="/products?sort=bestselling" className="text-sm font-bold text-coral">مشاهده همه</Link>
          <CarouselArrows api={api} canPrev={canPrev} canNext={canNext} />
        </div>
      </div>
      <ProductCarousel products={products} setApi={setApi} />
    </section>
  );
}
