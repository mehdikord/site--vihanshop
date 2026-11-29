"use client";

import ScrollVelocity from "@/components/reactbits/ScrollVelocity";

const Star = () => <span className="mx-[0.35em] inline-block text-apricot">✦</span>;

const rowA = ["ماگ و فنجان", "گلدان و دکوری", "ظروف سرامیکی", "قوری و چای‌خوری"];
const rowB = ["تراول ماگ", "ظروف چوبی", "شمع و جاشمعی", "قابلمه و پخت‌وپز"];

function Row({ items }: { items: string[] }) {
  return (
    <span dir="rtl" className="inline-flex items-center">
      {items.map((t) => (
        <span key={t} className="inline-flex items-center">
          {t}
          <Star />
        </span>
      ))}
    </span>
  );
}

/** Scroll-reactive ribbon (React Bits ScrollVelocity) */
export function MarqueeBand() {
  return (
    <section aria-hidden="true" dir="ltr" className="relative z-10 -my-6 overflow-hidden py-6">
      <div className="-mx-6 -rotate-[1.6deg] bg-coral py-3 text-white shadow-xl shadow-coral/20 md:py-4">
        <ScrollVelocity
          texts={[<Row key="a" items={rowA} />]}
          velocity={55}
          numCopies={5}
          fontSize="clamp(1.6rem, 4vw, 3.25rem)"
          scrollerStyle={{ fontFamily: "var(--font-display)", fontWeight: 400, lineHeight: 1.5, filter: "none" }}
        />
      </div>
      <div className="-mx-6 -mt-2 rotate-[1.2deg] bg-ink py-3 text-cream md:py-4">
        <ScrollVelocity
          texts={[<Row key="b" items={rowB} />]}
          velocity={-45}
          numCopies={5}
          fontSize="clamp(1.6rem, 4vw, 3.25rem)"
          scrollerStyle={{ fontFamily: "var(--font-display)", fontWeight: 400, lineHeight: 1.5, filter: "none" }}
        />
      </div>
    </section>
  );
}
