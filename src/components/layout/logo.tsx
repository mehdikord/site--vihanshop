import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden="true">
      <rect width="48" height="48" rx="15" fill="#f4502c" />
      <circle cx="37" cy="11" r="4" fill="#ffe3d5" />
      {/* vase silhouette */}
      <path
        d="M19 10h10v3.2c0 1.6.7 3 1.9 4.1 2.6 2.4 4.1 5.6 4.1 9.2 0 6.4-4.9 11.5-11 11.5S13 32.9 13 26.5c0-3.6 1.5-6.800 4.100-9.200 1.200-1.100 1.900-2.500 1.900-4.100V10Z"
        fill="#fff9f1"
      />
      <path d="M17.500 25.500c2.200 2 4.300 3 6.500 3s4.300-1 6.500-3" stroke="#f4502c" strokeWidth="2.200" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("group flex shrink-0 items-center gap-2.5 whitespace-nowrap", className)} aria-label="ویهان شاپ - صفحه اصلی">
      <LogoMark className="transition-transform duration-500 group-hover:-rotate-12" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.7rem] leading-[1.1]", light ? "text-white" : "text-ink")}>
          ویهان<span className="text-coral"> شاپ</span>
        </span>
        <span
          dir="ltr"
          className={cn("text-[0.58rem] font-semibold tracking-[0.42em]", light ? "text-white/60" : "text-muted-foreground")}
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
