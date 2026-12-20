"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { pad2, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const slides = [
  {
    label: "خانه و آشپزخانه",
    eyebrow: "زیبایی در جزئیات خانه",
    title: "خانه‌ای زیباتر،",
    accent: "با انتخاب‌های دلنشین",
    description: "ظروف و لوازم خانه و آشپزخانه، برای لحظه‌های زیبای هر روز.",
    action: "مشاهده محصولات",
    href: "/products",
    image: "/images/products/ceramic-03.webp",
    imageFit: "object-cover object-[35%_center] md:object-center",
    fade: "from-ink/80 via-ink/70",
    tone: "bg-ink",
  },
  {
    label: "خرید اقساطی",
    eyebrow: "خرید آسان با اسنپ‌پی",
    title: "امروز انتخاب کن،",
    accent: "در ۴ قسط پرداخت کن",
    description: "با اسنپ‌پی، خرید وسایل دوست‌داشتنی خانه‌ات آسان‌تر است.",
    action: "شرایط خرید قسطی",
    href: "#installments",
    image: "/images/products/tea-02.webp",
    imageFit: "object-cover object-[60%_center] md:object-[center_70%]",
    fade: "from-ink/90 via-ink/70 md:from-ink/80",
    tone: "bg-coral-dark",
  },
  {
    label: "ظروف پذیرایی",
    eyebrow: "برای میزهای صمیمی",
    title: "پذیرایی،",
    accent: "به سبک خودت",
    description: "از سینی چوبی تا ظرف مزه، برای دورهمی‌های شما.",
    action: "مشاهده ظروف پذیرایی",
    href: "/products?category=serving-ware",
    image: "/images/products/wood-01.webp",
    imageFit: "object-cover object-[40%_center] md:object-center",
    fade: "from-[#30271e]/80 via-[#30271e]/70",
    tone: "bg-[#453b2f]",
  },
];

const interval = 6_000;

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [hovering, setHovering] = useState(false);
  const touch = useRef({ x: 0, y: 0 });
  const stopped = paused ?? reduced;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (stopped || hovering) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [stopped, hovering]);

  function select(next: number) {
    setPaused(true);
    setIndex((next + slides.length) % slides.length);
  }

  return (
    <section className="container-x pt-2 md:pt-4" aria-label="پیشنهادهای ویهان شاپ" aria-roledescription="اسلایدر">
      <h1 className="sr-only">ویهان شاپ، فروشگاه ظروف و لوازم خانه و آشپزخانه</h1>
      <div
        className="relative isolate overflow-hidden rounded-2xl border border-border bg-ink shadow-sm md:rounded-3xl"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            select(index + (e.key === "ArrowLeft" ? 1 : -1));
          }
        }}
        onTouchStart={(e) => {
          const { clientX, clientY } = e.touches[0];
          touch.current = { x: clientX, y: clientY };
        }}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0].clientX - touch.current.x;
          const vertical = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(delta) > Math.max(55, Math.abs(vertical))) select(index + Math.sign(delta));
        }}
      >
        <div className="relative isolate grid bg-ink" aria-live={stopped ? "polite" : "off"}>
          {slides.map((slide, i) => (
            <div key={slide.href} inert={i !== index} className={cn(
              "relative isolate col-start-1 row-start-1 flex min-w-0 flex-col overflow-hidden transition-opacity duration-700 motion-reduce:transition-none md:min-h-[clamp(27rem,42vw,35rem)] md:flex-row",
              slide.tone, i === index ? "z-10 opacity-100" : "opacity-0",
            )}>
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  preload={i === 0}
                  loading={i ? "eager" : undefined}
                  sizes="(min-width: 1344px) 1280px, (min-width: 768px) calc(100vw - 66px), calc(100vw - 42px)"
                  className={slide.imageFit}
                />
                <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 bg-linear-to-t from-5% via-40% to-transparent to-72% md:bg-linear-to-l md:from-5% md:via-33% md:to-58%", slide.fade)} />
                <span aria-hidden="true" className="absolute end-4 top-4 rounded-full bg-milk/90 px-3 py-1.5 text-xs font-bold text-ink shadow-sm backdrop-blur-md md:end-6 md:top-6">
                  {slide.label}
                </span>
              </div>
              <div className="relative z-10 mt-auto flex flex-col items-start justify-center px-5 pt-[46%] pb-20 text-milk sm:px-8 sm:pt-[35%] md:my-auto md:w-[43%] md:px-8 md:pt-12 md:pb-20 lg:w-[41%] lg:px-10">
                <div className={cn("relative w-full [text-shadow:0_1px_5px_rgb(0_0_0/0.55),0_2px_12px_rgb(0_0_0/0.25)] motion-safe:transition-[transform,opacity] motion-safe:duration-700", i === index ? "translate-y-0 opacity-100" : "motion-safe:translate-y-3 opacity-0")}>
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#d3e2be] md:mb-5 md:text-sm">
                    <span className="h-px w-7 bg-current" aria-hidden="true" />
                    {slide.eyebrow}
                  </div>
                  <h2 className="text-[clamp(1.65rem,3.4vw,3rem)] leading-[1.4] font-black">
                    {slide.title}
                    <span className="mt-0.5 block text-[#d3e2be]">{slide.accent}</span>
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-7 text-milk md:mt-4 md:text-base md:leading-8">{slide.description}</p>
                  <Link href={slide.href} onFocus={() => setPaused(true)}
                    className="group mt-5 inline-flex min-h-12 items-center gap-4 rounded-full bg-milk py-1 ps-4 pe-1 text-sm font-bold text-ink [text-shadow:none] transition-colors hover:bg-[#d3e2be] md:mt-7 md:ps-5">
                    {slide.action}
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-coral-dark">
                      <ArrowLeft className="size-4" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-2 text-white sm:inset-x-6 md:inset-x-8 md:bottom-5 lg:inset-x-12">
          <div className="flex items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2 backdrop-blur-md" aria-label="انتخاب اسلاید">
            <span className="px-1 text-[11px] font-medium tabular-nums text-white/85" aria-hidden="true" dir="ltr">{pad2(index + 1)} / {pad2(slides.length)}</span>
            {slides.map((slide, i) => (
              <button
                type="button"
                key={slide.href}
                aria-label={`اسلاید ${toFa(i + 1)}: ${slide.label}`}
                aria-current={index === i}
                onClick={() => select(i)}
                className="group grid h-10 w-6 place-items-center rounded-full sm:w-8"
              >
                <span className={cn("h-1.5 rounded-full transition-all motion-reduce:transition-none", index === i ? "w-5 bg-white sm:w-7" : "w-1.5 bg-white/50 group-hover:bg-white")} />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-black/40 p-0.5 backdrop-blur-md">
            <button type="button" className="grid size-10 place-items-center rounded-full transition-colors hover:bg-white/20" aria-label="اسلاید قبلی" onClick={() => select(index - 1)}>
              <ChevronRight className="size-5" />
            </button>
            <button type="button" className="grid size-10 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-[#d3e2be]" aria-label="اسلاید بعدی" onClick={() => select(index + 1)}>
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" className="grid size-10 place-items-center rounded-full transition-colors hover:bg-white/20" aria-label={stopped ? "پخش اسلایدها" : "توقف اسلایدها"} onClick={() => setPaused(!stopped)}>
              {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
