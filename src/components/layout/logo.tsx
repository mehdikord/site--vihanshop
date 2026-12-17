import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
// the shop's own logo mark (white, transparent) — source: public/images/brand/vihan-logo-original.jpg
import logoMark from "../../../public/images/brand/logo-mark-white.png";

/** The Vihan mark on its sage tile. Size it with `size-*` classes. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-8 sm:size-10 shrink-0 place-items-center rounded-[31%] bg-brand", className)}>
      <Image src={logoMark} alt="" className="size-[64%] select-none" draggable={false} priority />
    </span>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("group flex shrink-0 items-center gap-1.5 sm:gap-2.5 whitespace-nowrap", className)} aria-label="ویهان شاپ - صفحه اصلی">
      <LogoMark className="transition-transform duration-500 group-hover:-rotate-12" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.4rem] sm:text-[1.7rem] leading-[1.1]", light ? "text-white" : "text-ink")}>
          ویهان<span className={light ? "text-brand" : "text-brand-ink"}> شاپ</span>
        </span>
        <span
          dir="ltr"
          className={cn("text-[0.58rem] font-semibold tracking-[0.25em] sm:tracking-[0.42em]", light ? "text-white/60" : "text-muted-foreground")}
        >
          VIHAN SHOP
        </span>
      </span>
    </Link>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("size-5", className)} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.500" cy="6.500" r="0.600" fill="currentColor" />
    </svg>
  );
}
