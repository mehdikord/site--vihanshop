import { TourButton } from "@/components/admin/tour/tour-button";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowUpLeft, Banknote, Mail, MessagesSquare, Package, Plus, ShoppingCart, Upload, PenSquare } from "lucide-react";
import { Badge, Card, CardHeader, LinkButton, Thumb } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { getSettings } from "@/lib/server/settings";
import { nonSampleProduct } from "@/lib/sample-product";
import { mediaUrl } from "@/lib/media";
import { faRelative, formatNumber, toFa } from "@/lib/format";
import { orderStatusMeta } from "@/lib/order-meta";

export const metadata: Metadata = { title: "داشبورد" };
// per-request admin page (session + live data)
export const instant = false;

const DAY = 86400000;

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export default async function DashboardPage() {
  await requireAdmin();
  const now = new Date();
  const today = startOfDay(now);
  const from = new Date(today.getTime() - 13 * DAY);
  const settings = await getSettings();

  const [todaySales, pendingOrders, published, outOfStock, pendingReviews, unread, recentOrders, lowStock, recentMessages, chartOrders] = await Promise.all([
    db.order.aggregate({ _sum: { total: true }, _count: true, where: { createdAt: { gte: today }, status: { not: "cancelled" } } }),
    db.order.count({ where: { status: "pending" } }),
    db.product.count({ where: { ...nonSampleProduct, status: "published" } }),
    db.product.count({ where: { ...nonSampleProduct, status: "published", stock: 0 } }),
    db.productReview.count({ where: { status: "pending" } }),
    db.contactMessage.count({ where: { isRead: false } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, number: true, firstName: true, lastName: true, total: true, status: true, createdAt: true } }),
    db.product.findMany({
      where: { ...nonSampleProduct, status: "published", stock: { lte: settings.shop.lowStockThreshold } },
      orderBy: { stock: "asc" },
      take: 6,
      select: { id: true, name: true, stock: true, images: { orderBy: { sortOrder: "asc" }, take: 1, select: { media: { select: { path: true } } } } },
    }),
    db.contactMessage.findMany({ where: { isRead: false }, orderBy: { createdAt: "desc" }, take: 4, select: { id: true, name: true, topic: true, createdAt: true } }),
    db.order.findMany({ where: { createdAt: { gte: from }, status: { not: "cancelled" } }, select: { total: true, createdAt: true } }),
  ]);

  // 14 day revenue series
  const series = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(from.getTime() + i * DAY);
    return { day, total: 0, count: 0 };
  });
  for (const o of chartOrders) {
    const idx = Math.floor((startOfDay(o.createdAt).getTime() - from.getTime()) / DAY);
    if (series[idx]) {
      series[idx].total += o.total;
      series[idx].count++;
    }
  }
  const max = Math.max(1, ...series.map((s) => s.total));
  const periodTotal = series.reduce((s, d) => s + d.total, 0);
  const periodCount = series.reduce((s, d) => s + d.count, 0);
  const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "short" });
  const dayNum = new Intl.DateTimeFormat("fa-IR", { day: "numeric" });

  const kpis = [
    { label: "فروش امروز", value: `${formatNumber(todaySales._sum.total ?? 0)}`, unit: "تومان", sub: `${toFa(todaySales._count)} سفارش`, icon: Banknote, href: "/admins/orders", accent: true },
    { label: "سفارش‌های در انتظار", value: toFa(pendingOrders), sub: "نیاز به بررسی", icon: ShoppingCart, href: "/admins/orders?status=pending" },
    { label: "محصولات فعال", value: toFa(published), sub: outOfStock ? `${toFa(outOfStock)} ناموجود` : "همه موجود", icon: Package, href: "/admins/products" },
    { label: "نظرات در انتظار", value: toFa(pendingReviews), sub: unread ? `${toFa(unread)} پیام خوانده‌نشده` : "پیام جدیدی نیست", icon: MessagesSquare, href: "/admins/reviews?status=pending" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div data-tour="page-header">
          <p className="text-sm font-semibold text-muted-foreground">{new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now)}</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-ink md:text-[1.75rem]">نمای کلی فروشگاه</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <TourButton tour="dashboard" />
          <LinkButton tour="add-product" href="/admins/products/new">
            <Plus /> محصول جدید
          </LinkButton>
          <LinkButton tour="upload" href="/admins/media" variant="outline">
            <Upload /> آپلود رسانه
          </LinkButton>
          <LinkButton tour="add-post" href="/admins/posts/new" variant="outline" className="hidden sm:inline-flex">
            <PenSquare /> نوشته جدید
          </LinkButton>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map((k, i) => (
          <Link
            key={k.label}
            data-tour={`kpi-${i}`}
            href={k.href}
            className={
              k.accent
                ? "group relative overflow-hidden rounded-2xl bg-ink p-5 text-white transition hover:-translate-y-0.5"
                : "group relative overflow-hidden rounded-2xl border border-border/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-ink/15"
            }
          >
            {k.accent && <span className="pointer-events-none absolute -end-10 -top-12 size-40 rounded-full bg-coral/40 blur-3xl" />}
            <div className="relative flex items-center justify-between">
              <span className={k.accent ? "text-xs font-bold text-white/60" : "text-xs font-bold text-muted-foreground"}>{k.label}</span>
              <span className={k.accent ? "grid size-9 place-items-center rounded-xl bg-white/10 text-apricot" : "grid size-9 place-items-center rounded-xl bg-coral/10 text-coral"}>
                <k.icon className="size-4.5" />
              </span>
            </div>
            <p className="relative mt-4 text-2xl font-black tracking-tight md:text-[1.7rem]">
              {k.value} {k.unit && <span className={k.accent ? "text-xs font-medium text-white/50" : "text-xs font-medium text-muted-foreground"}>{k.unit}</span>}
            </p>
            <p className={k.accent ? "relative mt-1 text-xs text-white/55" : "relative mt-1 text-xs text-muted-foreground"}>{k.sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* revenue */}
        <Card tour="revenue">
          <CardHeader
            title="فروش ۱۴ روز اخیر"
            description={`${formatNumber(periodTotal)} تومان از ${toFa(periodCount)} سفارش (بدون سفارش‌های لغوشده)`}
          />
          <div className="px-5 pb-5 pt-6">
            <div className="flex h-48 items-end gap-1.5 sm:gap-2.5" role="img" aria-label="نمودار فروش روزانه">
              {series.map((s, i) => {
                const h = s.total ? Math.max(6, (s.total / max) * 100) : 3;
                const isToday = i === series.length - 1;
                return (
                  <div key={i} className="group relative flex h-full flex-1 flex-col justify-end">
                    <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[0.65rem] font-bold text-white group-hover:block">
                      {formatNumber(s.total)} ت · {toFa(s.count)} سفارش
                    </span>
                    <span
                      className={isToday ? "block w-full rounded-md bg-coral" : s.total ? "block w-full rounded-md bg-ink/80 transition group-hover:bg-ink" : "block w-full rounded-md bg-ink/[0.07]"}
                      style={{ height: `${h}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex gap-1.5 sm:gap-2.5">
              {series.map((s, i) => (
                <span key={i} className="flex-1 text-center text-[0.6rem] leading-4 text-muted-foreground">
                  <span className="hidden sm:block">{weekday.format(s.day)}</span>
                  {dayNum.format(s.day)}
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* low stock */}
        <Card tour="low">
          <CardHeader
            title="موجودی رو به اتمام"
            description={`محصولات با موجودی ${toFa(settings.shop.lowStockThreshold)} عدد یا کمتر`}
            actions={
              <Link href="/admins/products?stock=low" className="text-xs font-bold text-coral hover:underline">
                همه
              </Link>
            }
          />
          {lowStock.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">موجودی همه‌ی محصولات کافی است.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {lowStock.map((p, i) => (
                <li data-tour={i === 0 ? "lowStock-row" : undefined} key={String(p.id)}>
                  <Link href={`/admins/products/${p.id}`} className="flex items-center gap-3 px-5 py-2.5 transition hover:bg-cream/50">
                    <Thumb src={mediaUrl(p.images[0]?.media.path)} className="size-10" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{p.name}</span>
                    {p.stock === 0 ? <Badge tone="danger">ناموجود</Badge> : <Badge tone="warning">{toFa(p.stock)} عدد</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* recent orders */}
        <Card tour="recent">
          <CardHeader
            title="آخرین سفارش‌ها"
            actions={
              <Link href="/admins/orders" className="inline-flex items-center gap-1 text-xs font-bold text-coral hover:underline">
                همه سفارش‌ها <ArrowUpLeft className="size-3.5" />
              </Link>
            }
          />
          {recentOrders.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-muted-foreground">هنوز سفارشی ثبت نشده است.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {recentOrders.map((o, i) => (
                <li data-tour={i === 0 ? "recentOrders-row" : undefined} key={String(o.id)}>
                  <Link href={`/admins/orders/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition hover:bg-cream/50 sm:grid-cols-[7rem_1fr_auto_auto]">
                    <span className="text-sm font-extrabold text-ink" dir="ltr">
                      {o.number}
                    </span>
                    <span className="order-3 truncate text-sm text-ink/80 sm:order-none">
                      {o.firstName} {o.lastName} <span className="text-xs text-muted-foreground">· {faRelative(o.createdAt)}</span>
                    </span>
                    <span className="text-sm font-bold text-ink">{formatNumber(o.total)} ت</span>
                    <span data-tour={i === 0 ? "recent-status" : undefined} className="order-4 justify-self-end sm:order-none">
                      <Badge tone={orderStatusMeta[o.status].tone} dot>
                        {orderStatusMeta[o.status].label}
                      </Badge>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* messages */}
        <Card tour="unread">
          <CardHeader
            title="پیام‌های خوانده‌نشده"
            actions={
              <Link href="/admins/messages" className="text-xs font-bold text-coral hover:underline">
                صندوق پیام
              </Link>
            }
          />
          {recentMessages.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <Mail className="size-6 text-muted-foreground/60" />
              <p className="mt-2 text-sm text-muted-foreground">پیام خوانده‌نشده‌ای ندارید.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {recentMessages.map((m, i) => (
                <li data-tour={i === 0 ? "recentMessages-row" : undefined} key={String(m.id)}>
                  <Link href={`/admins/messages?open=${m.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-cream/50">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand text-sm font-black text-ink">{m.name.charAt(0)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">{m.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{m.topic}</span>
                    </span>
                    <span className="text-[0.7rem] text-muted-foreground">{faRelative(m.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {outOfStock > 0 && (
            <div className="m-4 flex items-center gap-2.5 rounded-xl bg-amber-500/10 px-3.5 py-3 text-xs font-semibold text-amber-900">
              <AlertTriangle className="size-4 shrink-0" />
              {toFa(outOfStock)} محصول منتشرشده ناموجود است.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
