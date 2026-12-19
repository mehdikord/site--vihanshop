"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, BadgePercent, Boxes, CookingPot, CupSoda, Flower2, HandPlatter, Heart, LayoutGrid,
  Menu, PackageCheck, Phone, ShoppingBag, Sparkles, SprayCan, Truck, User, Utensils, WalletCards,
  type LucideIcon,
} from "lucide-react";
import { HeaderSearch } from "./header-search";
import { CategoryMegaMenu, MobileCategories } from "./category-menu";
import { UserMenu } from "./user-menu";
import { useAuth, useCart, useWishlist } from "@/lib/store";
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
  { href: "/#installments", label: "خرید اقساطی" },
  { href: "/users/wishlist", label: "علاقه‌مندی‌ها" },
  { href: "/users/orders", label: "پیگیری سفارش" },
  { href: "/blog", label: "وبلاگ" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

const categoryIcons: Record<string, LucideIcon> = {
  "serving-ware": HandPlatter,
  dinnerware: Utensils,
  "mugs-travel-mugs-water-flasks": CupSoda,
  drinkware: CupSoda,
  "cookware-and-tools": CookingPot,
  "storage-and-organization": Boxes,
  "kitchen-essentials": SprayCan,
  "home-accessories": Flower2,
};

const categoryBarLabels: Record<string, string> = {
  "serving-ware": "ظروف پذیرایی",
  dinnerware: "ظروف غذاخوری",
  "mugs-travel-mugs-water-flasks": "ماگ و تراول ماگ",
  drinkware: "ملزومات نوشیدنی",
  "cookware-and-tools": "ابزار پخت‌وپز",
  "storage-and-organization": "نگهداری و نظم‌دهی",
  "kitchen-essentials": "لوازم آشپزخانه",
  "home-accessories": "اکسسوری منزل",
};

function ServiceBar() {
  const site = useSite();
  return (
    <div className="bg-ink text-white print:hidden">
      <div className="container-x flex h-8 items-center justify-between gap-4 text-[0.7rem] font-medium sm:text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <Truck className="size-4 shrink-0 text-coral-soft" />
          <span className="truncate">{site.announcement || "ارسال به سراسر ایران"}</span>
          {site.freeShippingThreshold > 0 && (
            <span className="ms-2 hidden shrink-0 border-s border-white/25 ps-4 text-white/90 xl:inline">
              ارسال رایگان از {formatNumber(site.freeShippingThreshold)} تومان
            </span>
          )}
        </div>
        <nav aria-label="خدمات فروشگاه" className="flex shrink-0 items-center gap-5 text-white/90">
          <Link href="/#installments" className="hidden items-center gap-1.5 hover:text-white lg:flex"><WalletCards className="size-4" />خرید اقساطی</Link>
          <Link href="/users/orders" prefetch={false} className="hidden items-center gap-1.5 hover:text-white md:flex"><PackageCheck className="size-4" />پیگیری سفارش</Link>
          <Link href="/blog" className="hidden hover:text-white lg:block">مجله ویهان</Link>
          <Link href="/about" className="hidden hover:text-white lg:block">درباره ما</Link>
          <Link href="/contact" className="hidden items-center gap-1.5 hover:text-white sm:flex"><Phone className="size-3.5" />تماس با ما</Link>
          {site.instagram.url && (
            <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="اینستاگرام ویهان شاپ" className="grid h-8 place-items-center hover:text-white">
              <InstagramIcon className="size-4" />
            </a>
          )}
        </nav>
      </div>
    </div>
  );
}

function WishlistLink({ className }: { className: string }) {
  const saved = useWishlist((s) => s.ids.length);
  return (
    <Link href="/users/wishlist" prefetch={false} aria-label="علاقه‌مندی‌ها" className={cn("relative size-10 place-items-center rounded-xl text-ink transition-colors hover:bg-coral-soft/60 sm:size-11", className)}>
      <Heart className="size-[1.35rem]" />
      {saved > 0 && <span className="absolute end-0 top-0 rounded-full bg-coral px-1.5 text-xs font-bold text-white">{toFa(saved)}</span>}
    </Link>
  );
}

function ShoppingActions() {
  const { count, hydrated } = useCartSummary();
  const openCart = useCart((s) => s.openCart);
  return (
    <div className="flex shrink-0 items-center sm:gap-1 lg:gap-2">
      <UserMenu />
      <WishlistLink className="hidden min-[360px]:grid" />
      <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
      <button type="button" onClick={openCart} aria-label="سبد خرید"
        className="relative flex h-10 min-w-10 items-center justify-center gap-2 rounded-[0.85rem] bg-coral-dark px-2.5 text-sm font-bold text-white transition-colors hover:bg-ink sm:h-11 sm:px-4">
        <ShoppingBag className="size-5" />
        <span className="hidden whitespace-nowrap sm:inline">سبد خرید</span>
        {hydrated && count > 0 && (
          <span className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral-soft px-1 text-xs text-coral-dark ring-2 ring-white">
            {toFa(count)}
          </span>
        )}
      </button>
    </div>
  );
}

function CategoryBar({ categories }: { categories: CategoryItem[] }) {
  return (
    <nav aria-label="ناوبری اصلی" className="hidden border-b border-coral/10 bg-[#f1f5ee] lg:block print:hidden">
      <div className="container-x flex h-12 items-center gap-2 2xl:gap-4">
        <Link href="/products" className="flex shrink-0 items-center gap-1.5 border-e pe-3 text-xs font-extrabold whitespace-nowrap text-coral-dark hover:text-coral 2xl:pe-4 2xl:text-sm">
          همه محصولات <ArrowLeft className="size-4" />
        </Link>
        <div className="no-scrollbar flex min-w-0 flex-1 items-center justify-between gap-3 overflow-x-auto overscroll-x-contain px-1">
          {categories.map((category) => {
            const Icon = categoryIcons[category.slug] ?? LayoutGrid;
            return (
              <Link key={category.slug} href={`/products?category=${encodeURIComponent(category.slug)}`} prefetch={false}
                className="flex h-12 shrink-0 items-center gap-1.5 border-b-2 border-transparent text-xs font-semibold whitespace-nowrap text-ink transition-colors hover:border-coral hover:text-coral focus-visible:border-coral 2xl:text-sm">
                <Icon className="hidden size-4 shrink-0 text-coral min-[1500px]:block" />
                {categoryBarLabels[category.slug] ?? category.name}
              </Link>
            );
          })}
        </div>
        <Link href="/products?deal=1" className="flex shrink-0 items-center gap-1.5 rounded-[0.7rem] bg-white px-2 py-2 text-xs font-extrabold whitespace-nowrap text-coral-dark ring-1 ring-coral/15 transition-colors hover:bg-coral-soft 2xl:px-3 2xl:text-sm">
          <BadgePercent className="size-4 shrink-0" />تخفیف‌های ویژه
        </Link>
      </div>
    </nav>
  );
}

export function Header({ categories }: { categories: CategoryItem[] }) {
  return (
    <>
      <ServiceBar />
      <header className="sticky top-0 z-40 border-b border-coral/10 bg-white shadow-[0_3px_12px_-10px_rgba(32,51,41,0.2)]">
        <div className="container-x flex h-[4.5rem] items-center justify-between gap-1 sm:gap-4 lg:gap-6 xl:gap-8">
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <MobileNav categories={categories} />
            <Logo />
          </div>
          <CategoryMegaMenu categories={categories} />
          <HeaderSearch categories={categories} className="hidden max-w-2xl flex-1 md:block" />
          <ShoppingActions />
        </div>
      </header>
      <div className="border-b bg-white print:hidden lg:hidden">
        <div className="container-x flex items-center justify-between gap-3 py-2">
          <HeaderSearch categories={categories} className="z-30 flex-1 md:hidden" />
          <Link href="/products" className="hidden items-center gap-2 text-sm font-bold md:flex"><LayoutGrid className="size-4" />همه محصولات</Link>
          <Link href="/products?deal=1" className="hidden items-center gap-2 text-sm font-bold text-coral-dark md:flex"><BadgePercent className="size-4" />تخفیف‌های ویژه</Link>
          <Link href="/#installments" className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-[0.9rem] bg-coral-soft/60 px-3 text-xs font-bold text-coral-dark max-[375px]:hidden md:text-sm">
            <WalletCards className="size-4" />خرید قسطی
          </Link>
        </div>
      </div>
      <CategoryBar categories={categories} />
    </>
  );
}

function MobileNav({ categories }: { categories: CategoryItem[] }) {
  const site = useSite();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="منو"
          className="grid size-10 shrink-0 place-items-center rounded-xl text-ink transition hover:bg-coral-soft lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="gap-0 border-0 bg-cream p-0 data-[side=right]:w-[92%] sm:max-w-sm"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
        }}>
        <SheetHeader className="shrink-0 p-5 pb-3 pe-14" onClick={() => setOpen(false)}>
          <SheetTitle className="sr-only">منوی فروشگاه</SheetTitle>
          <Logo />
          <SheetDescription className="sr-only">دسته‌بندی‌ها و دسترسی سریع به صفحات فروشگاه</SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-1">
          <HeaderSearch categories={categories} className="mx-4" onNavigate={() => setOpen(false)} />
          <MobileCategories categories={categories} onClose={() => setOpen(false)} />
          <MobileAccountLink />

          <nav className="mt-2 mb-4 flex flex-col px-3" aria-label="ناوبری اصلی">
            {links.filter((l) => !categories.length || l.href !== "/products").map((l) => (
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

          {site.instagram.url && <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-5 mb-6 mt-auto flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-bold text-white"
          >
            <InstagramIcon />
            <span dir="ltr">{site.instagram.handle}</span>
          </a>}
        </div>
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
