"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowDown, ShieldCheck, Sparkles, Truck } from "lucide-react";
import Magnet from "@/components/reactbits/Magnet";
import ShinyText from "@/components/reactbits/ShinyText";
import { InstagramIcon } from "@/components/layout/logo";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Floating product cards around the arch. dx/dy = direction they fly off on scroll. */
const FLOATS = [
  {
    src: "/images/products/mug-01.webp",
    alt: "ماگ لعابی آفتاب",
    pos: "left-[2.5%] top-[21%] w-[12vw] max-lg:left-[3%] max-lg:top-[52%] max-lg:w-[25vw]",
    tilt: -9,
    dx: -420,
    dy: -260,
  },
  {
    src: "/images/products/decor-02.webp",
    alt: "گلدان سرامیکی مروارید",
    pos: "left-[39%] top-[56%] w-[13vw] max-lg:left-auto max-lg:right-[2%] max-lg:top-[74%] max-lg:w-[27vw]",
    tilt: 7,
    dx: 520,
    dy: 240,
  },
  {
    src: "/images/products/mug-03.webp",
    alt: "ماگ سرامیکی رُز",
    pos: "left-[41%] top-[15%] w-[8.5vw] max-lg:hidden",
    tilt: 11,
    dx: 460,
    dy: -320,
  },
  {
    src: "/images/products/candle-01.webp",
    alt: "جاشمعی سرامیکی پاییز",
    pos: "left-[1.5%] top-[69%] w-[10vw] max-lg:hidden",
    tilt: 6,
    dx: -480,
    dy: 300,
  },
];

/** Columns of the animated image wall that lives inside the arch (and fills the screen on scroll). */
const p = (name: string) => `/images/products/${name}.webp`;
const WALL = [
  ["mug-03", "decor-01", "cook-01", "candle-04"],
  ["ceramic-02", "tea-02", "wood-01", "decor-06"],
  ["decor-02", "mug-02", "candle-01", "ceramic-05"],
  ["travel-02", "decor-03", "mug-08", "wood-02"],
  ["ceramic-01", "tea-05", "decor-07", "mug-01"],
  ["cook-03", "mug-07", "decor-04", "candle-02"],
  ["wood-06", "ceramic-04", "tea-01", "decor-08"],
  ["mug-04", "candle-03", "ceramic-03", "travel-01"],
  ["decor-05", "wood-07", "mug-05", "tea-04"],
].map((col) => col.map(p));
/** each column repeats its photos 4× and the CSS loop shifts by exactly one repeat (25%) */
const REPEAT = [0, 1, 2, 3];

const CLIP_DESKTOP = "inset(16% 53% 8% 9% round 19vw 19vw 2.5vw 2.5vw)";
const CLIP_MOBILE = "inset(57% 9% 3% 9% round 41vw 41vw 7vw 7vw)";
const CLIP_FULL = "inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 1024px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { desktop, reduce } = ctx.conditions as { desktop: boolean; reduce: boolean };
          const start = desktop ? CLIP_DESKTOP : CLIP_MOBILE;
          gsap.set(".hero-stage", { clipPath: start });
          if (reduce) return;

          /* ---------- entrance ---------- */
          gsap
            .timeline({ defaults: { ease: "power4.out" } })
            .from(".hero-stage-intro", { scale: 1.3, opacity: 0, duration: 1.5 }, 0)
            .from(".hero-line > *", { yPercent: 118, duration: 1.15, stagger: 0.1 }, 0.1)
            .from(".hero-fade", { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.5)
            .from(".hero-deco", { scale: 0, opacity: 0, duration: 1, stagger: 0.08, ease: "back.out(1.8)" }, 0.35)
            .from(
              ".f-intro",
              { scale: 0, rotation: -25, opacity: 0, duration: 1.1, stagger: 0.12, ease: "back.out(1.5)" },
              0.55,
            );

          /* ---------- scroll story ---------- */
          const k = desktop ? 1 : 0.45;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: pin.current,
              start: "top top",
              end: "+=190%",
              scrub: 0.8,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.to(
            ".hero-text",
            desktop
              ? { xPercent: 30, opacity: 0, duration: 0.28, ease: "power2.in" }
              : { yPercent: -40, opacity: 0, duration: 0.28, ease: "power2.in" },
            0,
          )
            .to(
              ".f-scroll",
              {
                x: (_, el: HTMLElement) => Number(el.dataset.dx) * k,
                y: (_, el: HTMLElement) => Number(el.dataset.dy) * k,
                rotation: (i) => (i % 2 ? 40 : -40),
                scale: 0.55,
                opacity: 0,
                duration: 0.42,
                ease: "power2.in",
              },
              0,
            )
            .to(".hero-deco-scroll", { scale: 0, opacity: 0, duration: 0.3, ease: "power2.in" }, 0)
            .fromTo(".hero-stage", { clipPath: start }, { clipPath: CLIP_FULL, duration: 0.6, ease: "power2.inOut" }, 0.04)
            .fromTo(".hero-wall", { scale: 1.12 }, { scale: 1, duration: 0.7, ease: "power2.inOut" }, 0.04)
            .to(".wall-col", { yPercent: (i) => (i % 2 ? 5 : -5), duration: 1, ease: "none" }, 0)
            .fromTo(".hero-shade", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.38)
            .fromTo(
              ".act2-line > *",
              { yPercent: 125 },
              { yPercent: 0, duration: 0.26, stagger: 0.07, ease: "power3.out" },
              0.55,
            )
            .fromTo(".act2-fade", { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.2, stagger: 0.05, ease: "power2.out" }, 0.72)
            .set(".hero-text", { pointerEvents: "none" }, 0.28)
            .set(".hero-act2", { pointerEvents: "auto" }, 0.6)
            .to({}, { duration: 0.14 });

          gsap.set(".hero-act2", { visibility: "visible" });
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative -mt-(--header-h)" aria-label="معرفی ویهان شاپ">
      <div ref={pin} className="relative h-svh min-h-[40rem] overflow-hidden bg-cream">
        {/* decorative shapes */}
        <div className="hero-deco-scroll pointer-events-none absolute inset-0">
          <span className="hero-deco absolute left-[30%] top-[9%] size-[13vw] rounded-full bg-coral-soft max-lg:left-[58%] max-lg:top-[50%] max-lg:size-[30vw]" />
          <span className="hero-deco absolute -left-[5vw] bottom-[-7vw] size-[20vw] rounded-full bg-sand max-lg:hidden" />
          <span className="hero-deco absolute -right-[7vw] top-[12%] size-[18vw] rounded-full bg-sand/80 blur-[2px]" />
          <svg
            className="hero-deco absolute right-[34%] top-[22%] w-[8vw] text-coral max-lg:hidden"
            viewBox="0 0 120 40"
            fill="none"
            aria-hidden="true"
          >
            <path d="M4 20c12-22 24 22 37 0s24 22 37 0 25 22 38 0" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </div>

        {/* stage: an arch-shaped window onto a moving wall of product photos; grows to full-bleed on scroll */}
        <div className="hero-stage absolute inset-0 z-10 [clip-path:inset(57%_9%_3%_9%_round_41vw_41vw_7vw_7vw)] lg:[clip-path:inset(16%_53%_8%_9%_round_19vw_19vw_2.5vw_2.5vw)]">
          <div className="hero-stage-intro absolute inset-0 overflow-hidden bg-ink">
            <div
              dir="ltr"
              className="hero-wall absolute left-1/2 top-1/2 flex h-[170vh] w-[150vw] -translate-x-1/2 -translate-y-1/2 -rotate-[9deg] gap-[1.1vw] max-lg:w-[330vw] max-lg:gap-[3vw]"
            >
              {WALL.map((col, i) => (
                <div key={col[0]} className="wall-col min-w-0 flex-1">
                  <div
                    className={i % 2 ? "animate-wall-down" : "animate-wall-up"}
                    style={{ "--wall-duration": `${44 + (i % 3) * 10}s` } as React.CSSProperties}
                  >
                    {REPEAT.flatMap(() => col).map((src, j) => (
                      <div
                        key={`${src}-${j}`}
                        className="relative mb-[1.1vw] aspect-[4/5] overflow-hidden rounded-[1.3vw] bg-ink-soft max-lg:mb-[3vw] max-lg:rounded-[4vw]"
                      >
                        <Image src={src} alt="" fill loading="eager" sizes="(min-width: 1024px) 20vw, 40vw" className="object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {/* warm glow so the wall melts into the brand colours */}
            <span className="animate-glow pointer-events-none absolute -left-[12%] -top-[10%] size-[55vw] rounded-full bg-coral/40 mix-blend-soft-light blur-[110px]" />
            <span className="animate-glow pointer-events-none absolute -bottom-[25%] right-[5%] size-[50vw] rounded-full bg-apricot/35 mix-blend-soft-light blur-[120px] [animation-delay:-7s]" />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/25" />
          </div>
          <div className="hero-shade absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(31,25,21,0.82)_0%,rgba(31,25,21,0.72)_45%,rgba(31,25,21,0.9)_100%)] opacity-0" />
        </div>

        {/* floating product cards */}
        {FLOATS.map((f, i) => (
          <div key={f.src} className={`absolute z-20 ${f.pos}`}>
            <div className="f-scroll" data-dx={f.dx} data-dy={f.dy}>
              <div className="f-intro">
                <div
                  className="animate-floaty relative aspect-[4/5] overflow-hidden rounded-[2.2vw] border-[0.45vw] border-white bg-milk shadow-[0_24px_50px_-18px_rgba(31,25,21,0.45)] max-lg:rounded-[5vw] max-lg:border-[1vw]"
                  style={{ "--tilt": `${f.tilt}deg`, animationDelay: `${i * -1.4}s` } as React.CSSProperties}
                >
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 13vw, 27vw" className="object-cover" priority={i < 2} />
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* act 1 copy */}
        <div className="hero-text absolute inset-0 z-30 flex items-start pt-[calc(var(--header-h)+1.25rem)] lg:items-center lg:pt-(--header-h)">
          <div className="container-x">
            <div className="flex max-w-[36rem] flex-col items-start max-lg:mx-auto max-lg:items-center max-lg:text-center lg:w-[46%] lg:max-w-none">
              <span className="hero-fade inline-flex items-center gap-2 rounded-full border border-ink/10 bg-milk/80 px-4 py-2 text-xs font-bold backdrop-blur sm:text-sm">
                <Sparkles className="size-4 text-coral" />
                <ShinyText color="#1f1915" shineColor="#f4502c" speed={3}>
                  فروشگاه آنلاین اکسسوری و دکوراتیو خانه
                </ShinyText>
              </span>

              <h1 className="mt-4 font-display leading-[1.05] text-ink lg:mt-6">
                <span className="hero-line block overflow-hidden py-[0.06em]">
                  <span className="block text-[clamp(4.2rem,17vw,6.5rem)] lg:text-[clamp(6rem,10.5vw,11rem)]">
                    ویهان <span className="text-coral">شاپ</span>
                  </span>
                </span>
              </h1>

              <p className="hero-line overflow-hidden">
                <span className="block text-[clamp(1.15rem,4.6vw,1.5rem)] font-extrabold leading-relaxed text-ink lg:text-[clamp(1.5rem,2.3vw,2.25rem)]">
                  خانه و آشپزخانه‌ای زیبا، <span className="relative whitespace-nowrap">
                    با محصولات ما
                    <svg className="absolute -bottom-1.5 start-0 w-full text-coral" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M3 8c40-7 150-7 194-2" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                    </svg>
                  </span>
                </span>
              </p>

              <p className="hero-fade mt-5 hidden max-w-md text-base leading-8 text-muted-foreground lg:block">
                از ماگ صبحگاهی تا گلدان روی کنسول؛ مجموعه‌ای دست‌چین‌شده از ظروف سرامیکی، چوبی و قطعات دکوراتیو که به هر
                گوشه‌ی خانه رنگ و زندگی می‌دهد.
              </p>

              <div className="hero-fade mt-5 flex flex-wrap items-center gap-3 max-lg:justify-center lg:mt-8">
                <Magnet padding={50} magnetStrength={4}>
                  <Link
                    href="/products"
                    className="group flex h-13 items-center gap-2.5 rounded-full bg-coral px-7 text-sm font-extrabold text-white shadow-xl shadow-coral/35 transition-colors hover:bg-ink lg:h-15 lg:px-9 lg:text-base"
                  >
                    شروع خرید
                    <span className="grid size-7 place-items-center rounded-full bg-milk/20 transition-transform group-hover:-translate-x-1">
                      <ArrowLeft className="size-4" />
                    </span>
                  </Link>
                </Magnet>
                <Link
                  href="/products?deal=1"
                  className="flex h-13 items-center rounded-full border-2 border-ink px-6 text-sm font-extrabold text-ink transition hover:bg-ink hover:text-white lg:h-15 lg:px-8 lg:text-base"
                >
                  تخفیف‌های ویژه
                </Link>
              </div>

              <ul className="hero-fade mt-9 hidden flex-wrap items-center gap-x-7 gap-y-3 text-sm font-semibold text-ink/80 lg:flex">
                <li className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full bg-coral-soft text-coral">
                    <InstagramIcon className="size-4.5" />
                  </span>
                  +۳۲ هزار همراه در اینستاگرام
                </li>
                <li className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full bg-sand text-ink">
                    <Truck className="size-4.5" />
                  </span>
                  ارسال به سراسر ایران
                </li>
                <li className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full bg-sand text-ink">
                    <ShieldCheck className="size-4.5" />
                  </span>
                  ضمانت سلامت کالا
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <div className="hero-text pointer-events-none absolute bottom-5 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[0.7rem] font-bold text-ink/60 lg:flex">
          اسکرول کنید
          <span className="grid size-8 animate-bounce place-items-center rounded-full border border-ink/20 bg-milk/70">
            <ArrowDown className="size-4" />
          </span>
        </div>

        {/* act 2 copy (over the full-bleed photo) */}
        <div className="hero-act2 pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 text-center text-white" style={{ visibility: "hidden" }}>
          <div className="flex flex-col items-center">
            <span className="act2-fade rounded-full border border-white/30 bg-milk/10 px-5 py-2 text-xs font-bold backdrop-blur-md sm:text-sm">
              از آشپزخانه تا پذیرایی
            </span>
            <h2 className="mt-5 font-display leading-[1.15]">
              <span className="act2-line block overflow-hidden py-[0.08em]">
                <span className="block text-[clamp(3rem,10vw,9rem)]">هر گوشه‌ی خانه،</span>
              </span>
              <span className="act2-line block overflow-hidden py-[0.08em]">
                <span className="block text-[clamp(3rem,10vw,9rem)] text-coral">یک قاب دیدنی</span>
              </span>
            </h2>
            <p className="act2-fade mt-4 max-w-xl text-sm leading-8 text-white/85 sm:text-lg">
              بیش از ۸ دسته‌بندی از ظروف، اکسسوری و لوازم دکوراتیو؛ اصل، سالم و آماده‌ی ارسال به سراسر ایران.
            </p>
            <Link
              href="/products"
              className="act2-fade group mt-7 inline-flex h-14 items-center gap-3 rounded-full bg-milk px-8 text-sm font-extrabold text-ink transition-colors hover:bg-coral hover:text-white sm:text-base"
            >
              مشاهده همه محصولات
              <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
