import Link from "next/link";
import { Clock, MapPin, Phone, Send, ShieldCheck } from "lucide-react";
import type { SiteInfo } from "@/lib/settings";
import type { CategoryItem } from "@/lib/types";
import { InstagramIcon, Logo } from "./logo";

const quick = [
  { href: "/products", label: "همه محصولات" },
  { href: "/products?sort=bestselling", label: "پرفروش‌ترین‌ها" },
  { href: "/products?sort=newest", label: "جدیدترین‌ها" },
  { href: "/products?deal=1", label: "تخفیف‌های ویژه" },
  { href: "/blog", label: "وبلاگ" },
  { href: "/about", label: "درباره ما" },
  { href: "/#installments", label: "خرید اقساطی" },
  { href: "/contact", label: "تماس با ما" },
  { href: "/cart", label: "سبد خرید" },
  { href: "/users", label: "حساب کاربری" },
];

export function Footer({ site, categories }: { site: SiteInfo; categories: CategoryItem[] }) {
  return (
    <footer id="footer" className="relative mt-auto overflow-hidden bg-ink text-cream">
      {/* giant wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.28em] select-none text-center font-display text-[30vw] leading-none text-white/[0.04]"
      >
        ویهان
      </div>

      <div className="container-x relative grid gap-12 pb-12 pt-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:pt-20">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-7 text-cream/70">
            {site.slogan}. ویهان شاپ مجموعه‌ای دست‌چین‌شده از اکسسوری منزل، لوازم آشپزخانه و
            قطعات دکوراتیو را با ضمانت سلامت و اصالت کالا به سراسر ایران ارسال می‌کند.
          </p>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-milk/10 py-2 pe-5 ps-2 text-sm font-bold transition hover:bg-coral"
          >
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-tr from-apricot to-coral">
              <InstagramIcon />
            </span>
            <span dir="ltr">{site.instagram.handle}</span>
          </a>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-apricot">دسته‌بندی‌ها</h3>
          <ul className="mt-5 space-y-3 text-sm text-cream/75">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="transition hover:text-white hover:ps-1">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-apricot">دسترسی سریع</h3>
          <ul className="mt-5 space-y-3 text-sm text-cream/75">
            {quick.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-white hover:ps-1">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-apricot">ارتباط با ما</h3>
          <ul className="mt-5 space-y-4 text-sm text-cream/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-apricot" />
              <span className="leading-7">{site.address.line}</span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-apricot" />
              <span className="leading-7">پشتیبانی آنلاین ۲۴ ساعته، ۷ روز هفته</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-5 shrink-0 text-apricot" />
              <a href={site.phone.href} dir="ltr" className="leading-7 transition hover:text-white">
                {site.phone.display}
              </a>
            </li>
            <li className="flex gap-3">
              <Send className="mt-0.5 size-5 shrink-0 text-apricot" />
              <a href={site.telegram.url} target="_blank" rel="noopener noreferrer" dir="ltr" className="leading-7 transition hover:text-white">
                {site.telegram.handle}
              </a>
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-apricot" />
              <span className="leading-7">ضمانت سلامت و اصالت کالا</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream/55 sm:flex-row">
          <p>© {site.name} — تمامی حقوق محفوظ است.</p>
          <p>
            پیاده‌سازی توسط{" "}
            <a href="https://tarnama.farahame.com" target="_blank" rel="noopener noreferrer" className="font-bold text-apricot hover:underline">
              فراهم
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
