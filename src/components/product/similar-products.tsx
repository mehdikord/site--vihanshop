"use client";

import { Shapes } from "lucide-react";
import { CarouselArrows, ProductCarousel, useCarouselNav } from "@/components/product/product-carousel";
import { SectionHeading } from "@/components/shared/section-heading";
import type { ProductSummary as Product } from "@/lib/types";

export function SimilarProducts({ products, categoryHref }: { products: Product[]; categoryHref: string }) {
  const { api, setApi, canPrev, canNext } = useCarouselNav();
  return (
    <section className="container-x py-16 md:py-24">
      <SectionHeading
        eyebrow={
          <>
            <Shapes className="size-3.5" /> پیشنهاد ویهان
          </>
        }
        title="محصولات مشابه"
        href={categoryHref}
        linkLabel="همه‌ی این دسته"
      >
        <CarouselArrows api={api} canPrev={canPrev} canNext={canNext} />
      </SectionHeading>
      <ProductCarousel products={products} setApi={setApi} />
    </section>
  );
}
