import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Heart, MessageSquarePlus, Package, ShoppingBag, Star, Truck } from "lucide-react";
import { OrderCard } from "@/components/account/order-card";
import { EmptyState, Panel, PanelHeader, TextLink, buttonClass, OrderStatusPill, OrderThumbs, OrderTracker } from "@/components/account/ui";
import { greetingName } from "@/lib/account";
import { faDate, formatNumber, toFa } from "@/lib/format";
import { getDashboard } from "@/lib/server/account";
import { requireUser } from "@/lib/server/user-auth";
import type { ProductSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "پیشخوان" };
// per-customer page (session + live data)
export const instant = false;

export default async function AccountDashboard() {
  const user = await requireUser();
  const d = await getDashboard(user.id);
  const today = new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  const stats = [
    { label: "سفارش‌های جاری", value: toFa(d.counts.active), href: "/users/orders?status=active", accent: d.counts.active > 0 },
    { label: "همه‌ی سفارش‌ها", value: toFa(d.counts.all), href: "/users/orders" },
    { label: "مجموع خرید (تومان)", value: formatNumber(d.spent), href: "/users/invoices" },
    { label: "سود شما از تخفیف‌ها", value: formatNumber(d.saved), href: "/users/invoices" },
  ];

  return (
    <div className="space-y-6">
      {/* greeting */}
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{today}</p>
          <h1 className="mt-1 font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.25] text-ink">سلام {greetingName(d.profile)}، خوش آمدی</h1>
        </div>
        {d.completion < 100 && <CompletionBadge percent={d.completion} />}
      </header>

      {/* figures */}
      <dl className="grid grid-cols-2 overflow-hidden rounded-[1.75rem] border border-border/80 bg-milk md:grid-cols-4">
        {stats.map((s, i) => (
          <Link
            key={s.label}
            href={s.href}
            className={cn(
              "group flex flex-col-reverse gap-1 p-4 transition hover:bg-cream md:p-5",
              i % 2 === 1 && "border-s border-border/80",
              i >= 2 && "border-t border-border/80 md:border-t-0",
              i === 2 && "md:border-s",
            )}
          >
            <dt className="text-xs font-semibold text-muted-foreground">{s.label}</dt>
            <dd className={cn("text-xl font-black tabular-nums md:text-2xl", s.accent ? "text-coral" : "text-ink")}>{s.value}</dd>
          </Link>
        ))}
      </dl>

      {/* the order that is on its way */}
      {d.activeOrder && (
        <Panel className="relative overflow-hidden border-0 bg-sand/70 p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-ink/70">
                <Truck className="size-4.5 text-coral" /> سفارش در جریان
              </p>
              <p className="mt-1.5 flex flex-wrap items-center gap-2.5">
                <span dir="ltr" className="text-xl font-black text-ink">
                  {toFa(d.activeOrder.number)}
                </span>
                <OrderStatusPill status={d.activeOrder.status} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                ثبت در {faDate(d.activeOrder.createdAt)}، {d.activeOrder.shippingTitle}
              </p>
            </div>
            <OrderThumbs thumbs={d.activeOrder.thumbs} max={3} size="sm" />
          </div>
          <OrderTracker status={d.activeOrder.status} className="mt-7" />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
            {d.activeOrder.trackingCode ? (
              <p className="text-sm text-ink/75">
                کد رهگیری مرسوله:{" "}
                <b dir="ltr" className="font-black tracking-wider text-ink">
                  {toFa(d.activeOrder.trackingCode)}
                </b>
              </p>
            ) : (
              <p className="text-sm text-ink/70">کد رهگیری پس از ارسال مرسوله همین‌جا نمایش داده می‌شود.</p>
            )}
            <Link href={`/users/orders/${d.activeOrder.number}`} className={buttonClass.dark + " h-11"}>
              پیگیری سفارش
            </Link>
          </div>
        </Panel>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* recent orders */}
        <section>
          <PanelHeader title="آخرین سفارش‌ها" icon={Package} action={d.counts.all > 0 && <TextLink href="/users/orders">همه‌ی سفارش‌ها</TextLink>} />
          {d.recent.length ? (
            <div className="space-y-3">
              {d.recent.map((o) => (
                <OrderCard key={o.number} order={o} />
              ))}
            </div>
          ) : (
            <Panel>
              <EmptyState
                icon={ShoppingBag}
                title="هنوز سفارشی ثبت نکرده‌اید"
                text="اولین خریدتان از ویهان که ثبت شود، وضعیت ارسال و فاکتورش را از همین‌جا دنبال می‌کنید."
                action={
                  <Link href="/products" className={buttonClass.primary}>
                    دیدن محصولات <ArrowLeft className="size-4" />
                  </Link>
                }
              />
            </Panel>
          )}
        </section>

        {/* waiting for a review */}
        <aside className="space-y-6">
          {d.awaiting.length > 0 && (
            <Panel>
              <PanelHeader title="منتظر دیدگاه شما" icon={MessageSquarePlus} />
              <p className="-mt-2 mb-4 text-xs leading-6 text-muted-foreground">این کالاها به دستتان رسیده‌اند. تجربه‌تان به خریداران بعدی کمک می‌کند.</p>
              <ul className="space-y-2">
                {d.awaiting.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link href={`/products/${p.slug}#reviews`} className="group flex items-center gap-3 rounded-2xl p-1.5 transition hover:bg-cream">
                      <Thumb product={p} className="size-12" />
                      <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{p.name}</span>
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-coral/10 px-2.5 py-1 text-[0.7rem] font-extrabold text-coral transition group-hover:bg-coral group-hover:text-white">
                        <Star className="size-3.5" /> ثبت
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel>
            <PanelHeader
              title="علاقه‌مندی‌ها"
              icon={Heart}
              action={d.wishlistCount > 0 && <TextLink href="/users/wishlist">{toFa(d.wishlistCount)} کالا</TextLink>}
            />
            {d.wishlist.length ? (
              <ul className="grid grid-cols-4 gap-2 xl:grid-cols-3">
                {d.wishlist.slice(0, 6).map((p) => (
                  <li key={p.id}>
                    <Link href={`/products/${p.slug}`} title={p.name} className="block">
                      <Thumb product={p} className="aspect-square w-full" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-7 text-muted-foreground">
                روی قلب هر محصول بزنید تا این‌جا برای بعد نگه داشته شود.{" "}
                <Link href="/products" className="font-bold text-coral hover:underline">
                  گشتی در فروشگاه
                </Link>
              </p>
            )}
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Thumb({ product, className }: { product: ProductSummary; className?: string }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-xl bg-sand", className)}>
      {product.images[0] && <Image src={product.images[0]} alt={product.name} fill sizes="96px" className="object-cover" />}
      {product.isSample && <span className="absolute inset-x-0 bottom-0 bg-ink/90 text-center text-[0.65rem] font-bold text-white">نمونه</span>}
    </span>
  );
}

/** Ring showing how complete the profile is, linking to the form. */
function CompletionBadge({ percent }: { percent: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <Link href="/users/profile" className="group flex items-center gap-3 rounded-full bg-milk py-1.5 pe-5 ps-1.5 ring-1 ring-border transition hover:ring-coral">
      <span className="relative grid size-14 place-items-center">
        <svg viewBox="0 0 52 52" className="absolute inset-0 -rotate-90 -scale-x-100" aria-hidden="true">
          <circle cx="26" cy="26" r={r} fill="none" strokeWidth="5" className="stroke-sand" />
          <circle cx="26" cy="26" r={r} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-coral" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} />
        </svg>
        <span className="text-xs font-black text-ink">{toFa(percent)}٪</span>
      </span>
      <span>
        <span className="block text-sm font-extrabold text-ink">پروفایل‌تان را کامل کنید</span>
        <span className="block text-xs text-muted-foreground group-hover:text-coral">برای صدور فاکتور به نام شما</span>
      </span>
    </Link>
  );
}
