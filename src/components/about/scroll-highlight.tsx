"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Paragraph whose words light up one by one as it scrolls through the viewport.
 * Words wrapped in *asterisks* are tinted with the brand colour.
 */
export function ScrollHighlight({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 45%", scrub: 0.6 },
          },
        );
      });
    },
    { scope: ref },
  );

  const words = text.split(/\s+/);
  return (
    <p ref={ref} className={cn("flex flex-wrap gap-x-[0.3em]", className)}>
      {words.map((w, i) => {
        const accent = w.startsWith("*");
        return (
          <span key={`${w}-${i}`} data-word className={accent ? "text-coral" : undefined}>
            {w.replace(/\*/g, "")}
          </span>
        );
      })}
    </p>
  );
}
