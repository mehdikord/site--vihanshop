"use client";

import Image from "next/image";
import { Quote, Star } from "lucide-react";
import Aurora from "@/components/reactbits/Aurora";

const cards = [
  { src: "/images/products/decor-02.webp", className: "left-[8%] top-[9%] w-[34%] -rotate-6", delay: "0s" },
  { src: "/images/products/mug-01.webp", className: "right-[9%] top-[16%] w-[30%] rotate-6", delay: "-2s" },
  { src: "/images/products/cook-01.webp", className: "left-[30%] top-[36%] w-[36%] rotate-2", delay: "-4s" },
];

export function LoginVisual() {
  return (
    <div className="relative hidden overflow-hidden bg-ink lg:block">
      <div className="absolute inset-0 opacity-90">
        <Aurora colorStops={["#f4502c", "#ff9a6c", "#ffe3d5"]} amplitude={1.15} blend={0.6} speed={0.7} />
      </div>
      <span className="bg-dots absolute inset-0 opacity-30 invert" />

      {cards.map((c) => (
        <div key={c.src} className={`absolute ${c.className}`}>
          <div
            className="animate-floaty relative aspect-[4/5] overflow-hidden rounded-[2rem] border-[6px] border-white/95 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]"
            style={{ animationDelay: c.delay }}
          >
            <Image src={c.src} alt="" fill sizes="20vw" className="object-cover" priority />
          </div>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/85 to-transparent px-12 pb-12 pt-40 text-white">
        <Quote className="size-10 -scale-x-100 fill-apricot text-apricot" />
        <p className="mt-4 font-display text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[1.25]">
          خانه‌ای که حال‌تان را
          <br />
          <span className="text-apricot">خوب می‌کند</span>
        </p>
        <div className="mt-6 flex items-center gap-4 text-sm text-white/75">
          <span className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="size-4 fill-apricot text-apricot" />
            ))}
          </span>
          همراه بیش از ۳۲ هزار خانواده‌ی ویهان در اینستاگرام
        </div>
      </div>
    </div>
  );
}
