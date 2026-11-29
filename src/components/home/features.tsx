"use client";

import { BadgeCheck, Headset, LayoutGrid, ShieldCheck, ThumbsUp, Truck } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import CountUp from "@/components/reactbits/CountUp";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const features = [
  { icon: LayoutGrid, title: "تنوع بالا", text: "صدها مدل در ۸ دسته‌بندی، برای هر سلیقه" },
  { icon: ShieldCheck, title: "خرید امن", text: "درگاه بانکی معتبر و پرداخت قسطی اسنپ‌پی" },
  { icon: Truck, title: "ارسال سریع", text: "به سراسر ایران؛ همان‌روز در گرگان" },
  { icon: BadgeCheck, title: "ضمانت اصالت", text: "کالای اصل با ضمانت سلامت فیزیکی" },
  { icon: Headset, title: "پشتیبانی ۲۴/۷", text: "هر روز هفته، قبل و بعد از خرید" },
];

const stats = [
  { to: 32, suffix: "K+", label: "همراه اینستاگرام" },
  { to: 8, suffix: "", label: "دسته‌بندی" },
  { to: 31, suffix: "", label: "استان" },
];

/** "Why Vihan": one compact dark panel — headline + stats on top, five slim feature cells below. */
export function Features() {
  return (
    <section className="container-x py-16 md:py-24" id="why-vihan">
      <AnimatedContent distance={50} duration={0.9} threshold={0.15}>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-cream md:rounded-[2.5rem]">
          <span className="pointer-events-none absolute -start-24 -top-28 -z-10 size-80 rounded-full bg-coral/35 blur-[100px]" />
          <span className="bg-dots pointer-events-none absolute inset-0 -z-10 opacity-25 invert" />

          {/* top: headline + stats */}
          <div className="flex flex-col gap-8 border-b border-white/10 p-6 md:p-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5 text-[0.7rem] font-extrabold text-apricot">
                <ThumbsUp className="size-3.5" /> چرا ویهان شاپ؟
              </span>
              <h2 className="mt-4 text-[clamp(1.35rem,2.6vw,2rem)] font-black leading-[1.5] tracking-tight">
                خریدی که خیالتان را <span className="text-coral">راحت</span> می‌کند
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-6 text-cream/55 md:text-sm md:leading-7">
                از انتخاب تا تحویل، همه‌چیز را طوری چیده‌ایم که فقط لذت خرید برای شما بماند.
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col rounded-2xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/10 sm:min-w-28">
                  <dd dir="ltr" className="text-end font-display text-2xl leading-none text-cream md:text-3xl">
                    <CountUp to={s.to} duration={1.4} suffix={s.suffix} />
                  </dd>
                  <dt className="mt-1.5 text-[0.65rem] font-semibold text-cream/50 md:text-xs">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* bottom: five slim feature cells, divided by hairlines */}
          <ul className="grid grid-cols-2 gap-px bg-white/10 lg:grid-cols-5">
            {features.map((f, i) => (
              <li
                key={f.title}
                className={cn(
                  "group relative overflow-hidden bg-ink p-5 transition-colors duration-500 hover:bg-ink-soft md:p-6",
                  i === features.length - 1 && "col-span-2 lg:col-span-1",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-white/[0.06] text-coral ring-1 ring-white/10 transition duration-500 group-hover:-rotate-6 group-hover:bg-coral group-hover:text-white group-hover:ring-coral">
                    <f.icon className="size-5" strokeWidth={1.8} />
                  </span>
                  <span className="text-[0.7rem] font-black tabular-nums text-cream/25 transition-colors duration-500 group-hover:text-coral">
                    {toFa(String(i + 1).padStart(2, "0"))}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-extrabold md:text-[0.95rem]">{f.title}</h3>
                <p className="mt-1 text-[0.72rem] leading-6 text-cream/50 md:text-xs md:leading-6">{f.text}</p>
                <span className="absolute inset-x-0 bottom-0 h-0.5 origin-right scale-x-0 bg-coral transition-transform duration-500 group-hover:scale-x-100" />
              </li>
            ))}
          </ul>
        </div>
      </AnimatedContent>
    </section>
  );
}
