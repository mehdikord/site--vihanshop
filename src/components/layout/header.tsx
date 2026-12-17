"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import { ChevronDown, Menu, Search, ShoppingBag, Sparkles, Truck, User } from "lucide-react";
import { UserMenu } from "./user-menu";
import { useAuth, useCart } from "@/lib/store";
import type { CategoryItem } from "@/lib/types";
import { useCartSummary, useSite } from "@/components/site-provider";
import { formatNumber, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { InstagramIcon, Logo } from "./logo";

const links = [
  { href: "/", label: "خانه" },
  { href: "/products", label: "همه محصولات" },
  { href: "/products?deal=1", label: "تخفیف‌های ویژه", hot: true },
  { href: "/blog", label: "وبلاگ" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export function Header({ categories }: { categories: CategoryItem[] }) {
  const site = useSite();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, hydrated } = useCartSummary();
  const openCart = useCart((s) => s.openCart);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled ? "bg-cream/85 shadow-[0_8px_30px_-18px_rgba(31,25,21,0.35)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      {/* announcement bar */}
      <div
        className={cn(
          "overflow-hidden bg-ink text-cream transition-[max-height] duration-300",
          scrolled ? "max-h-0" : "max-h-9",
        )}
      >
        <div className="container-x flex h-9 items-center justify-center gap-2 text-[0.72rem] font-medium sm:text-xs">
          <Truck className="size-4 text-apricot" />
          <span>{site.announcement}</span>
          {site.freeShippingThreshold > 0 && (
            <>
              <span className="hidden text-cream/40 sm:inline">✦</span>
              <span className="hidden sm:inline">ارسال رایگان برای خریدهای بالای {formatNumber(site.freeShippingThreshold)} تومان</span>
            </>
          )}
        </div>
      </div>

      <div className="container-x flex h-[4.5rem] items-center gap-1 sm:gap-3 lg:gap-4">
        <MobileNav categories={categories} />
        <Logo />

        <nav className="hidden items-center gap-1 xl:flex" aria-label="ناوبری اصلی">
          {links.slice(0, 2).map((l) => (
            <NavLink key={l.href} {...l} />
          ))}

          {/* categories mega menu */}
          <div className="group/mega">
            <button
              type="button"
              className="flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-3 text-sm font-semibold text-ink/80 transition hover:bg-ink/5 hover:text-ink"
            >
              دسته‌بندی‌ها
              <ChevronDown className="size-4 transition-transform duration-300 group-hover/mega:rotate-180" />
            </button>
            <div className="invisible absolute inset-x-0 top-full z-10 translate-y-2 opacity-0 transition-all duration-300 group-focus-within/mega:visible group-focus-within/mega:translate-y-0 group-focus-within/mega:opacity-100 group-hover/mega:visible group-hover/mega:translate-y-0 group-hover/mega:opacity-100">
              <div className="container-x pt-1">
                <div className="grid grid-cols-4 gap-3 rounded-[2rem] border border-border bg-milk p-4 shadow-2xl shadow-ink/10 xl:grid-cols-7">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/products?category=${c.slug}`}
                      className="group/item flex flex-col items-center gap-2 rounded-3xl p-2 text-center transition hover:bg-cream"
                    >
                      <span className={cn("relative block aspect-square w-full overflow-hidden rounded-[1.4rem]", c.tone)}>
                        {c.image && <Image
                          src={c.image}
                          alt={c.name}
                          fill
                          sizes="140px"
                          className="object-cover transition duration-500 group-hover/item:scale-110"
                        />}
                      </span>
                      <span className="text-xs font-bold text-ink">{c.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {links.slice(2).map((l) => (
            <NavLink key={l.href} {...l} />
          ))}
        </nav>

        <div className="ms-auto flex items-center sm:gap-1.5">
          <Form action="/products" className="relative hidden min-[1440px]:block">
            <input
              name="q"
              type="search"
              placeholder="جستجوی محصول…"
              aria-label="جستجوی محصول"
              className="h-11 w-48 rounded-full border border-border bg-milk/80 pe-4 ps-11 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-coral focus:ring-4 focus:ring-coral/15"
            />
            <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </Form>
          <button
            type="button"
            aria-label="جستجو"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(!searchOpen)}
            className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-ink/5 min-[1440px]:hidden"
          >
            <Search className="size-5" />
          </button>

          <UserMenu />

          <button
            type="button"
            onClick={openCart}
            aria-label="سبد خرید"
            className="group relative flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-coral px-3 sm:px-4 text-sm font-bold text-white transition hover:bg-coral-dark active:scale-95"
          >
            <ShoppingBag className="size-5 transition-transform group-hover:-rotate-12" />
            <span className="hidden sm:inline">سبد خرید</span>
            <span
              className={cn(
                "absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-milk px-1 ring-1 ring-border text-xs font-extrabold text-coral-dark transition-transform group-hover:bg-milk group-hover:text-coral",
                hydrated && count > 0 ? "scale-100" : "scale-0",
              )}
            >
              {toFa(count)}
            </span>
          </button>
        </div>
      </div>
      {searchOpen && (
        <Form action="/products" onSubmit={() => setSearchOpen(false)} onKeyDown={(e) => { if (e.key === "Escape") setSearchOpen(false); }}
          className="container-x flex gap-2 bg-background py-3 shadow-sm min-[1440px]:hidden">
          <input name="q" type="search" autoFocus maxLength={80} aria-label="جستجوی محصول" placeholder="نام محصول را بنویسید…"
            className="h-11 min-w-0 flex-1 rounded-full border bg-milk px-4 text-sm outline-coral" />
          <button className="rounded-full bg-coral px-5 text-sm font-bold text-white">جستجو</button>
        </Form>
      )}
    </header>
  );
}

function NavLink({ href, label, hot }: { href: string; label: string; hot?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition",
        hot ? "text-coral hover:bg-coral/10" : "text-ink/80 hover:bg-ink/5 hover:text-ink",
      )}
    >
      {hot && <Sparkles className="size-4" />}
      {label}
    </Link>
  );
}

function MobileNav({ categories }: { categories: CategoryItem[] }) {
  const site = useSite();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="منو"
          className="grid size-11 place-items-center rounded-full text-ink transition hover:bg-ink/5 xl:hidden"
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[88%] gap-0 overflow-y-auto border-0 bg-cream p-0 data-[side=right]:w-[88%] sm:max-w-sm">
        <SheetHeader className="p-5 pb-3">
          <SheetTitle asChild>
            <div>
              <Logo />
            </div>
          </SheetTitle>
          <SheetDescription className="sr-only">منوی ناوبری فروشگاه</SheetDescription>
        </SheetHeader>

        <Form action="/products" className="relative mx-5">
          <input
            name="q"
            type="search"
            placeholder="جستجوی محصول…"
            className="h-12 w-full rounded-full border border-border bg-milk pe-4 ps-11 text-sm outline-none focus:border-coral"
          />
          <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </Form>

        <MobileAccountLink />

        <nav className="mt-2 flex flex-col px-3">
          {links.map((l) => (
            <SheetClose asChild key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "flex items-center gap-2 rounded-2xl px-3 py-3 text-base font-bold transition hover:bg-milk",
                  l.hot ? "text-coral" : "text-ink",
                )}
              >
                {l.hot && <Sparkles className="size-4" />}
                {l.label}
              </Link>
            </SheetClose>
          ))}
        </nav>

        <p className="mt-4 px-6 text-xs font-bold text-muted-foreground">دسته‌بندی‌ها</p>
        <div className="mt-2 grid grid-cols-2 gap-2.5 px-5 pb-6">
          {categories.map((c) => (
            <SheetClose asChild key={c.slug}>
              <Link href={`/products?category=${c.slug}`} className="flex items-center gap-2.5 rounded-2xl bg-milk p-2">
                <span className={cn("relative size-11 shrink-0 overflow-hidden rounded-xl", c.tone)}>
                  {c.image && <Image src={c.image} alt="" fill sizes="44px" className="object-cover" />}
                </span>
                <span className="text-xs font-bold leading-5 text-ink">{c.name}</span>
              </Link>
            </SheetClose>
          ))}
        </div>

        <a
          href={site.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-5 mb-6 mt-auto flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-bold text-white"
        >
          <InstagramIcon />
          <span dir="ltr">{site.instagram.handle}</span>
        </a>
      </SheetContent>
    </Sheet>
  );
}

function MobileAccountLink() {
  const user = useAuth((s) => s.user);
  return (
    <SheetClose asChild>
      <Link href={user ? "/users" : "/login"} className="mx-5 mt-4 flex items-center gap-3 rounded-2xl bg-ink p-3 text-white">
        <span className="grid size-10 place-items-center rounded-xl bg-coral font-display text-lg leading-none">{user ? (user.firstName || "و").slice(0, 1) : <User className="size-5" />}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-extrabold">{user ? user.fullName || "حساب کاربری من" : "ورود یا ثبت‌نام"}</span>
          <span className="block text-xs text-white/60">{user ? "سفارش‌ها، علاقه‌مندی‌ها و نشانی‌ها" : "با شماره موبایل، در چند ثانیه"}</span>
        </span>
      </Link>
    </SheetClose>
  );
}
