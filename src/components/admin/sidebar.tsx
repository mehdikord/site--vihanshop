"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ExternalLink, Menu, X } from "lucide-react";
import { useState } from "react";
import { LogoMark } from "@/components/layout/logo";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { adminNav, type NavBadgeKey, type NavItem } from "./nav";

export type NavBadges = Partial<Record<NavBadgeKey, number>>;

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavList({ badges, onNavigate }: { badges: NavBadges; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-5" aria-label="منوی مدیریت">
      {adminNav.map((group, gi) => (
        <div key={group.title ?? gi} data-tour={`nav-${gi}`}>
          {group.title && <p className="mb-1.5 px-3 text-[0.68rem] font-bold tracking-wide text-cream/35">{group.title}</p>}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              const count = item.badge ? badges[item.badge] ?? 0 : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[0.85rem] font-semibold transition",
                      active ? "bg-white/[0.09] text-white" : "text-cream/65 hover:bg-white/[0.05] hover:text-cream",
                    )}
                  >
                    {active && <span className="absolute -start-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-e-full bg-coral" />}
                    <item.icon className={cn("size-[1.05rem] shrink-0", active ? "text-coral" : "text-cream/45 group-hover:text-cream/80")} strokeWidth={2} />
                    <span className="flex-1 truncate">{item.label}</span>
                    {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1.5 text-[0.65rem] font-extrabold text-white">{toFa(count > 99 ? "99+" : count)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link data-tour="brand" href="/admins" className="flex items-center gap-2.5">
      <LogoMark className="size-9" />
      <span className="leading-tight">
        <span className="block font-display text-xl text-white">
          ویهان<span className="text-coral"> شاپ</span>
        </span>
        <span className="block text-[0.65rem] font-semibold text-cream/45">پنل مدیریت</span>
      </span>
    </Link>
  );
}

export function Sidebar({ badges }: { badges: NavBadges }) {
  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col bg-ink lg:flex">
      <div className="flex h-16 items-center px-6">
        <Brand />
      </div>
      <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-6 pt-3">
        <NavList badges={badges} />
      </div>
      <div className="border-t border-white/[0.07] p-3">
        <a data-tour="sidebar-shop" href="/" target="_blank" rel="noopener" className="flex h-10 items-center gap-3 rounded-xl px-3 text-[0.85rem] font-semibold text-cream/65 transition hover:bg-white/[0.05] hover:text-cream">
          <ExternalLink className="size-4 text-cream/45" /> مشاهده فروشگاه
        </a>
      </div>
    </aside>
  );
}

export function MobileNav({ badges }: { badges: NavBadges }) {
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button data-tour="mobile-menu" type="button" aria-label="منو" className="grid size-10 place-items-center rounded-xl text-ink hover:bg-ink/5 lg:hidden">
          <Menu className="size-5" />
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:hidden" />
        <DialogPrimitive.Content
          dir="rtl"
          className="fixed inset-y-0 start-0 z-50 flex w-72 max-w-[85vw] flex-col bg-ink outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right lg:hidden"
        >
          <DialogPrimitive.Title className="sr-only">منوی مدیریت</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">پیمایش بخش‌های پنل</DialogPrimitive.Description>
          <div className="flex h-16 items-center justify-between px-5">
            <Brand />
            <DialogPrimitive.Close className="grid size-9 place-items-center rounded-lg text-cream/70 hover:bg-white/10" aria-label="بستن">
              <X className="size-5" />
            </DialogPrimitive.Close>
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-6 pt-2">
            <NavList badges={badges} onNavigate={() => setOpen(false)} />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
