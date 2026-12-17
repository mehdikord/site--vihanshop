"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const arches = [
  { src: "/categories/images/home-accessories.webp", alt: "اکسسوری منزل", className: "mt-16 md:mt-28", speed: -60 },
  { src: "/categories/images/drinkware.webp", alt: "ملزومات نوشیدنی", className: "", speed: 40 },
  { src: "/categories/images/dinnerware.webp", alt: "ظروف سرامیکی لعابی", className: "mt-10 md:mt-20", speed: -30 },
  { src: "/categories/images/serving-ware.webp", alt: "ست چوبی سرو", className: "mt-24 max-md:hidden md:mt-40", speed: 70 },
];

export function AboutHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from("[data-line] > *", { yPercent: 115, duration: 1.1, stagger: 0.1 }, 0.1)
          .from("[data-fade]", { y: 24, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.45)
          .from("[data-arch]", { y: 90, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.35);

        // gentle parallax: each arch drifts at its own speed while the hero scrolls away
        gsap.utils.toArray<HTMLElement>("[data-arch-inner]").forEach((el) => {
          gsap.to(el, {
            y: Number(el.dataset.speed),
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden">
      <span className="pointer-events-none absolute -end-32 -top-24 size-[30rem] rounded-full bg-coral-soft blur-3xl" />
      <span className="pointer-events-none absolute -start-40 top-64 size-[28rem] rounded-full bg-sand blur-3xl" />

      <div className="container-x relative pb-24 pt-10 md:pb-28 md:pt-16">
        <span data-fade className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral">
          <Sparkles className="size-3.5" /> درباره ویهان شاپ
        </span>

        <h1 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.3] text-ink">
          <span data-line className="block overflow-hidden py-[0.06em]">
            <span className="block">خانه با جزئیات کوچک</span>
          </span>
          <span data-line className="block overflow-hidden py-[0.06em]">
            <span className="block">
              <span className="text-coral">زیبا</span> می‌شود
            </span>
          </span>
        </h1>

        <p data-fade className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground md:text-[0.95rem] md:leading-8">
          ما در ویهان شاپ دنبال همان جزئیات می‌گردیم: ماگی که صبح را دلپذیرتر کند، گلدانی که به کنسول جان بدهد و ظرفی که سفره
          را دیدنی کند.
        </p>

        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-3 items-start gap-3 md:mt-12 md:grid-cols-4 md:gap-5">
          {arches.map((a, i) => (
            <div key={a.src} data-arch className={a.className}>
              <div data-arch-inner data-speed={a.speed}>
                <div className="relative aspect-[3/4.2] overflow-hidden bg-sand [border-radius:50%_50%_1.5rem_1.5rem/35.7%_35.7%_1.5rem_1.5rem] md:[border-radius:50%_50%_2.5rem_2.5rem/35.7%_35.7%_2.5rem_2.5rem]">
                  <Image src={a.src} alt={a.alt} fill priority={i < 3} sizes="(min-width: 1024px) 210px, (min-width: 768px) 24vw, 32vw" className="object-cover" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
