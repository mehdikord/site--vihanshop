"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import type { ProductSummary as Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

export function useCarouselNav() {
  const [api, setApi] = useState<CarouselApi>();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const sync = useCallback((a: NonNullable<CarouselApi>) => {
    setCanPrev(a.canScrollPrev());
    setCanNext(a.canScrollNext());
    setProgress(Math.max(0, Math.min(1, a.scrollProgress())));
  }, []);

  useEffect(() => {
    if (!api) return;
    const raf = requestAnimationFrame(() => sync(api));
    api.on("select", sync).on("reInit", sync).on("scroll", sync);
    return () => {
      cancelAnimationFrame(raf);
      api.off("select", sync).off("reInit", sync).off("scroll", sync);
    };
  }, [api, sync]);

  return { api, setApi, canPrev, canNext, progress };
}

export function CarouselArrows({
  api,
  canPrev,
  canNext,
  light = false,
}: {
  api: CarouselApi;
  canPrev: boolean;
  canNext: boolean;
  light?: boolean;
}) {
  const base = cn(
    "grid size-11 place-items-center rounded-full border-2 transition disabled:opacity-30",
    light
      ? "border-white/25 text-white enabled:hover:bg-milk enabled:hover:text-ink"
      : "border-ink/15 text-ink enabled:hover:border-ink enabled:hover:bg-ink enabled:hover:text-white",
  );
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={base} onClick={() => api?.scrollPrev()} disabled={!canPrev} aria-label="قبلی">
        <ArrowRight className="size-5" />
      </button>
      <button type="button" className={base} onClick={() => api?.scrollNext()} disabled={!canNext} aria-label="بعدی">
        <ArrowLeft className="size-5" />
      </button>
    </div>
  );
}

export function ProductCarousel({
  products,
  ranked = false,
  setApi,
  className,
}: {
  products: Product[];
  ranked?: boolean;
  setApi?: (api: CarouselApi) => void;
  className?: string;
}) {
  return (
    <Carousel
      setApi={setApi}
      opts={{ direction: "rtl", align: "start", dragFree: true, containScroll: "trimSnaps" }}
      className={className}
    >
      <CarouselContent className="-ms-4 md:-ms-6">
        {products.map((p, i) => (
          <CarouselItem key={p.id} className="basis-[68%] ps-4 sm:basis-[42%] md:basis-1/3 md:ps-6 lg:basis-1/4 xl:basis-1/5">
            <ProductCard product={p} rank={ranked ? i + 1 : undefined} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
