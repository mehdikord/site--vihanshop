"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Heart, LayoutGrid, MapPin, MessageSquareText, Package, ReceiptText, UserRound, type LucideIcon } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";

export type NavCounts = { active: number; wishlist: number; addresses: number; awaiting: number };

type Item = { href: string; label: string; short: string; icon: LucideIcon; badge?: (c: NavCounts) => number; hot?: boolean };

export const ACCOUNT_NAV: Item[] = [
  { href: "/users", label: "پیشخوان", short: "پیشخوان", icon: LayoutGrid },
  { href: "/users/orders", label: "سفارش‌های من", short: "سفارش‌ها", icon: Package, badge: (c) => c.active, hot: true },
  { href: "/users/invoices", label: "فاکتورها", short: "فاکتورها", icon: ReceiptText },
  { href: "/users/wishlist", label: "علاقه‌مندی‌ها", short: "علاقه‌مندی", icon: Heart, badge: (c) => c.wishlist },
  { href: "/users/reviews", label: "دیدگاه‌های من", short: "دیدگاه‌ها", icon: MessageSquareText, badge: (c) => c.awaiting, hot: true },
  { href: "/users/addresses", label: "نشانی‌ها", short: "نشانی‌ها", icon: MapPin, badge: (c) => c.addresses },
  { href: "/users/profile", label: "اطلاعات حساب و امنیت", short: "حساب کاربری", icon: UserRound },
];

const isActive = (pathname: string, href: string) => (href === "/users" ? pathname === "/users" : pathname === href || pathname.startsWith(`${href}/`));

/** Vertical navigation of the desktop sidebar. */
export function SideNav({ counts }: { counts: NavCounts }) {
  const pathname = usePathname();
  return (
    <nav aria-label="حساب کاربری" className="rounded-[1.75rem] border border-border/80 bg-milk p-2.5">
      <ul className="space-y-0.5">
        {ACCOUNT_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          const badge = item.badge?.(counts) ?? 0;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("relative flex h-12 items-center gap-3 rounded-2xl px-3 text-sm font-bold transition-colors", active ? "text-coral" : "text-ink/75 hover:bg-cream hover:text-ink")}
              >
                {active && <motion.span layoutId="account-side-active" className="absolute inset-0 rounded-2xl bg-coral/[0.08]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                {active && <motion.span layoutId="account-side-bar" className="absolute inset-y-3 start-0 w-1 rounded-full bg-coral" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <item.icon className="relative size-5 shrink-0" />
                <span className="relative flex-1">{item.label}</span>
                {badge > 0 && (
                  <span className={cn("relative grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[0.7rem] font-black", item.hot ? "bg-coral text-white" : "bg-sand text-ink")}>{toFa(badge)}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 border-t border-border/80 pt-2">
        <LogoutButton className="h-12 w-full justify-start gap-3 rounded-2xl px-3 text-sm" />
      </div>
    </nav>
  );
}

/** Sticky, horizontally scrolling pills for phones and tablets. */
export function PillNav({ counts }: { counts: NavCounts }) {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);

  // keep the active pill in view after navigating
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>("[aria-current='page']");
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [pathname]);

  return (
    <nav aria-label="حساب کاربری" className="sticky top-[4.5rem] z-30 -mx-5 bg-cream/90 px-5 py-2.5 backdrop-blur-xl md:-mx-8 md:px-8 lg:hidden" data-print-hide>
      <ul ref={listRef} className="no-scrollbar flex gap-1.5 overflow-x-auto overscroll-x-contain">
        {ACCOUNT_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          const badge = item.badge?.(counts) ?? 0;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("relative flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.8rem] font-bold transition-colors", active ? "text-white" : "bg-milk text-ink/80 ring-1 ring-border")}
              >
                {active && <motion.span layoutId="account-pill-active" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <item.icon className="relative size-4" />
                <span className="relative whitespace-nowrap">{item.short}</span>
                {badge > 0 && item.hot && <span className="relative grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[0.65rem] font-black text-white">{toFa(badge)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
