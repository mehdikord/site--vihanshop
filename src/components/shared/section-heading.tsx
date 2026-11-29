"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SplitText from "@/components/reactbits/SplitText";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "مشاهده همه",
  align = "start",
  light = false,
  children,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "start" | "center";
  light?: boolean;
  /** extra controls rendered next to the link (e.g. carousel arrows) */
  children?: React.ReactNode;
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "mb-8 flex gap-5 md:mb-12",
        centered ? "flex-col items-center text-center" : "flex-col md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("flex flex-col", centered ? "items-center" : "items-start")}>
        {eyebrow && (
          <span
            className={cn(
              "mb-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold",
              light ? "bg-milk/10 text-apricot" : "bg-coral/10 text-coral",
            )}
          >
            {eyebrow}
          </span>
        )}
        <SplitText
          tag="h2"
          text={title}
          splitType="words"
          delay={70}
          duration={0.9}
          rootMargin="-60px"
          textAlign={centered ? "center" : "start"}
          className={cn(
            "py-1 text-[clamp(1.75rem,4.6vw,3.25rem)] font-black leading-[1.35] tracking-tight",
            light ? "text-white" : "text-ink",
          )}
        />
        {description && (
          <p className={cn("mt-2 max-w-xl text-sm leading-7 md:text-base md:leading-8", light ? "text-white/70" : "text-muted-foreground")}>
            {description}
          </p>
        )}
      </div>

      {(href || children) && (
        <div className="flex shrink-0 items-center gap-3">
          {children}
          {href && (
            <Link
              href={href}
              className={cn(
                "group inline-flex h-11 items-center gap-2 rounded-full border-2 px-5 text-sm font-bold transition",
                light
                  ? "border-white/25 text-white hover:border-white hover:bg-milk hover:text-ink"
                  : "border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-white",
              )}
            >
              {linkLabel}
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
