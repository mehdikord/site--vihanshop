"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const slides = [
  {
    title: "خانه‌ای زیباتر، با انتخاب‌های دوست‌داشتنی‌تر",
    description: "ظروف و لوازم خانه و آشپزخانه",
    action: "مشاهده محصولات",
    href: "/products",
    image: "/categories/images/dinnerware.webp",
    tone: "bg-[#e2ebdf]",
  },
  {
    title: "خرید قسطی با اسنپ‌پی",
    description: "خرید امروز، پرداخت در ۴ قسط",
    action: "شرایط خرید قسطی",
    href: "#installments",
    image: "/api/product-photo/double-glass-teapot-01",
    tone: "bg-[#eee9da]",
  },
  {
    title: "ظروف پذیرایی",
    description: "از سینی چوبی تا ظرف مزه، برای دورهمی‌های شما",
    action: "مشاهده ظروف پذیرایی",
    href: "/products?category=serving-ware",
    image: "/categories/images/serving-ware.webp",
    tone: "bg-[#d9e7df]",
  },
];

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
    }, 5_000);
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
        className="relative isolate overflow-hidden rounded-3xl bg-coral-soft"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") select(index + 1);
          if (e.key === "ArrowRight") select(index - 1);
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
        <div className="grid" aria-live={stopped ? "polite" : "off"}>
          {slides.map((slide, i) => (
            <div key={slide.href} inert={i !== index} className={cn(
              "col-start-1 row-start-1 grid min-h-64 grid-cols-[56%_44%] transition-opacity duration-300 motion-reduce:transition-none md:min-h-80 md:grid-cols-2 lg:min-h-96",
              slide.tone, i === index ? "z-10 opacity-100" : "opacity-0",
            )}>
              <div className="flex flex-col items-start justify-center gap-3 px-4 pt-6 pb-16 sm:px-8 md:gap-5 lg:px-16">
                <h2 className="font-display text-[clamp(1.45rem,4vw,3.8rem)] leading-[1.25] text-ink">{slide.title}</h2>
                <p className="text-xs leading-6 text-ink/80 sm:text-base md:text-lg">{slide.description}</p>
                <Link href={slide.href} onFocus={() => setPaused(true)} onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-coral px-3 text-xs font-bold text-white transition-colors hover:bg-coral-dark sm:px-6 sm:text-sm">
                  {slide.action} <ArrowLeft className="size-4 shrink-0" />
                </Link>
              </div>
              <div className="relative overflow-hidden rounded-s-[35%]">
                <Image src={slide.image} alt="" fill preload={i === 0} loading={i ? "eager" : undefined} sizes="(min-width: 1344px) 640px, 50vw" className={i === 1 ? "bg-muted object-contain" : "object-cover"} />
              </div>
            </div>
          ))}
        </div>
        <div className="absolute start-2 bottom-2 z-20 flex items-center text-ink sm:start-6 sm:bottom-4 lg:start-14">
          <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-white/60" aria-label="اسلاید قبلی" onClick={() => select(index - 1)}><ChevronRight className="size-5" /></button>
          {slides.map((s, i) => (
            <button type="button" key={s.href} aria-label={`اسلاید ${toFa(i + 1)}: ${s.title}`} aria-current={index === i} onClick={() => select(i)} className="grid h-10 w-5 place-items-center">
              <span className={cn("h-1.5 rounded-full", index === i ? "w-4 bg-coral" : "w-1.5 bg-ink/30")} />
            </button>
          ))}
          <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-white/60" aria-label="اسلاید بعدی" onClick={() => select(index + 1)}><ChevronLeft className="size-5" /></button>
          <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-white/60" aria-label={stopped ? "پخش اسلایدها" : "توقف اسلایدها"} onClick={() => setPaused(!stopped)}>
            {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
