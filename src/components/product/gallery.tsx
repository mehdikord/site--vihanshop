"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SampleBadge } from "./sample-badge";
import { DiscountBadge } from "./price";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Gallery({
  images,
  name,
  discount,
  isNew,
  isSample,
}: {
  images: string[];
  name: string;
  discount: number;
  isNew: boolean;
  isSample: boolean;
}) {
  const [mainRef, mainApi] = useEmblaCarousel({ direction: "rtl", loop: true });
  const [selected, setSelected] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const onSelect = useCallback(() => {
    if (mainApi) setSelected(mainApi.selectedScrollSnap());
  }, [mainApi]);

  useEffect(() => {
    if (!mainApi) return;
    mainApi.on("select", onSelect).on("reInit", onSelect);
    return () => {
      mainApi.off("select", onSelect).off("reInit", onSelect);
    };
  }, [mainApi, onSelect]);

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
      {/* thumbnails */}
      {images.length > 1 && <div className="no-scrollbar flex gap-2.5 overflow-x-auto md:w-20 md:flex-col md:overflow-visible lg:w-24">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => mainApi?.scrollTo(i)}
            aria-label={`تصویر ${toFa(i + 1)}`}
            aria-current={selected === i}
            className={cn(
              "relative aspect-square w-18 shrink-0 overflow-hidden rounded-2xl bg-muted outline-offset-2 transition md:w-full",
              selected === i ? "outline-3 outline-coral" : "opacity-60 hover:opacity-100",
            )}
          >
            <Image src={src} alt="" fill sizes="96px" className="object-contain" />
          </button>
        ))}
      </div>}

      {/* main slider */}
      <div className="group relative min-w-0 flex-1">
        <div ref={mainRef} className="overflow-hidden rounded-[2rem] bg-muted md:rounded-[2.5rem]">
          <div className="flex">
            {images.map((src, i) => (
              <div
                key={src}
                className="relative aspect-square min-w-0 shrink-0 grow-0 basis-full cursor-zoom-in overflow-hidden md:aspect-[4/5] lg:aspect-square xl:aspect-[5/5.4]"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
                }}
                onClick={() => setZoomOpen(true)}
              >
                <Image
                  src={src}
                  alt={`${name} - تصویر ${toFa(i + 1)}`}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-contain transition-transform duration-500 ease-out md:hover:scale-[1.7]"
                  style={{ transformOrigin: origin }}
                />
              </div>
            ))}
          </div>
        </div>

        <span className="pointer-events-none absolute start-4 top-4 flex flex-col items-start gap-2">
          {isSample && <SampleBadge />}
          <DiscountBadge discount={discount} className="px-3.5 py-1.5 text-sm" />
          {isNew && <span className="rounded-full bg-ink px-3.5 py-1.5 text-sm font-extrabold text-cream">جدید</span>}
        </span>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="نمایش تمام‌صفحه"
          className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-milk/90 text-ink shadow backdrop-blur transition hover:bg-ink hover:text-white"
        >
          <Expand className="size-5" />
        </button>

        {images.length > 1 && <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
          <span dir="ltr" className="rounded-full bg-ink/75 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
            {toFa(selected + 1)} / {toFa(images.length)}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => mainApi?.scrollPrev()}
              aria-label="تصویر قبلی"
              className="grid size-11 place-items-center rounded-full bg-milk/90 text-ink shadow backdrop-blur transition hover:bg-coral hover:text-white"
            >
              <ArrowRight className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => mainApi?.scrollNext()}
              aria-label="تصویر بعدی"
              className="grid size-11 place-items-center rounded-full bg-milk/90 text-ink shadow backdrop-blur transition hover:bg-coral hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </button>
          </div>
        </div>}
      </div>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-[min(92vw,56rem)] overflow-hidden rounded-[2rem] border-0 bg-ink p-0 sm:max-w-[min(92vw,56rem)]">
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <DialogDescription className="sr-only">نمای بزرگ تصویر محصول</DialogDescription>
          <div className="relative aspect-square max-h-[86svh] w-full">
            <Image src={images[selected]} alt={name} fill sizes="90vw" className="object-contain" />
            {isSample && <span className="absolute bottom-5 start-5"><SampleBadge /></span>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
