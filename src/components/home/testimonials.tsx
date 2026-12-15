"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, MessageCircleHeart, Quote } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { Stars } from "@/components/product/price";
import type { Testimonial } from "@/lib/types";
import { pad2, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const SLIDE_MS = 6500;

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Minimal testimonial spotlight: a summary panel + one quote at a time.
 * The active progress segment is a CSS animation; when it ends the next quote shows,
 * so hovering (which pauses the animation) also pauses the rotation.
 */
export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const average = testimonials.length ? testimonials.reduce((s, x) => s + x.rating, 0) / testimonials.length : 0;
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const t = testimonials[index];
  const go = (i: number) => setIndex((i + testimonials.length) % testimonials.length);

  if (!t) return null;

  return (
    <section className="container-x py-16 md:py-24" id="testimonials">
      <AnimatedContent distance={50} duration={0.9} threshold={0.15}>
        <div className="group/t grid overflow-hidden rounded-[2rem] border border-border bg-milk shadow-[0_30px_80px_-60px_rgba(31,25,21,0.6)] md:rounded-[2.5rem] lg:grid-cols-[0.85fr_1.15fr]">
          {/* summary */}
          <div className="relative flex flex-col overflow-hidden bg-sand/70 p-6 md:p-10">
            <span className="pointer-events-none absolute -bottom-24 -end-20 size-64 rounded-full bg-coral/15 blur-3xl" />
            <span className="relative inline-flex items-center gap-1.5 self-start rounded-full bg-coral/10 px-3 py-1.5 text-[0.7rem] font-extrabold text-coral">
              <MessageCircleHeart className="size-3.5" /> صدای مشتری‌ها
            </span>
            <h2 className="relative mt-4 text-[clamp(1.35rem,2.6vw,2rem)] font-black leading-[1.5] tracking-tight text-ink">
              رضایت شما، <span className="text-coral">بهترین ویترین</span> ما
            </h2>

            <div className="relative mt-6 flex items-end gap-4">
              <span className="font-display text-6xl leading-none text-ink">{toFa(average.toFixed(1))}</span>
              <span className="pb-1">
                <Stars value={average} />
                <span className="mt-1 block text-xs text-muted-foreground">میانگین امتیاز خریداران</span>
              </span>
            </div>

            <div className="relative mt-6 flex items-center gap-3">
              <span className="flex shrink-0">
                {testimonials.slice(0, 5).map((p, i) => (
                  <span
                    key={p.name}
                    className={cn(
                      "-ms-2.5 grid size-9 shrink-0 place-items-center rounded-full border-2 border-sand text-xs font-black first:ms-0",
                      i % 2 ? "bg-ink text-cream" : "bg-coral-soft text-coral",
                    )}
                  >
                    {p.name.charAt(0)}
                  </span>
                ))}
              </span>
              <span className="text-xs leading-5 text-ink/70">
                از گرگان تا تبریز،
                <br />
                خانه‌هایی که به ویهان اعتماد کردند
              </span>
            </div>

            {/* controls */}
            <div className="relative mt-8 flex items-center justify-between lg:mt-auto lg:pt-10">
              <span dir="ltr" className="text-sm font-black tabular-nums text-ink">
                {pad2(index + 1)} <span className="text-ink/30">/ {pad2(testimonials.length)}</span>
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="نظر قبلی"
                  className="grid size-11 place-items-center rounded-full border-2 border-ink/15 text-ink transition hover:border-ink hover:bg-ink hover:text-cream"
                >
                  <ArrowRight className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="نظر بعدی"
                  className="grid size-11 place-items-center rounded-full bg-coral text-white shadow-lg shadow-coral/30 transition hover:bg-ink"
                >
                  <ArrowLeft className="size-5" />
                </button>
              </span>
            </div>
          </div>

          {/* spotlight quote */}
          <div className="relative flex flex-col p-6 md:p-10 lg:p-12">
            <Quote className="pointer-events-none absolute end-6 top-5 size-12 -scale-x-100 fill-coral/15 text-transparent md:end-10 md:top-8 md:size-14" />

            <figure key={index} className="relative flex flex-1 flex-col animate-in fade-in slide-in-from-bottom-3 duration-500">
              <Stars value={t.rating} />
              <blockquote className="mt-6 flex-1 text-base font-medium leading-9 text-ink md:text-xl md:leading-[2.6rem]">«{t.text}»</blockquote>
              <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <span className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-ink text-base font-black text-cream">{t.name.charAt(0)}</span>
                  <span>
                    <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                      {t.name}
                      <BadgeCheck className="size-4 text-coral" aria-label="خریدار تأییدشده" />
                    </span>
                    <span className="text-xs text-muted-foreground">{t.city}</span>
                  </span>
                </span>
                <span className="rounded-full border border-border bg-cream px-3.5 py-1.5 text-xs font-bold text-ink/80">
                  خریدار <span className="text-coral">{t.product}</span>
                </span>
              </figcaption>
            </figure>

            {/* progress segments (clickable) */}
            <div className="relative mt-8 flex gap-1.5" role="tablist" aria-label="انتخاب نظر">
              {testimonials.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`نظر ${p.name}`}
                  onClick={() => go(i)}
                  className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10 transition hover:bg-ink/20"
                >
                  {i < index && <span className="absolute inset-0 rounded-full bg-ink/70" />}
                  {i === index &&
                    (reduced ? (
                      <span className="absolute inset-0 rounded-full bg-coral" />
                    ) : (
                      <span
                        key={index}
                        onAnimationEnd={() => go(index + 1)}
                        className="absolute inset-0 origin-right rounded-full bg-coral group-hover/t:[animation-play-state:paused]"
                        style={{ animation: `grow ${SLIDE_MS}ms linear forwards` }}
                      />
                    ))}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AnimatedContent>
    </section>
  );
}
