import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { OrderCard } from "@/components/account/order-card";
import { EmptyState, PageTitle, Pager, Panel, buttonClass } from "@/components/account/ui";
import { toFa } from "@/lib/format";
import { ORDER_TABS, getOrderTabCounts, getOrders, type OrderTab } from "@/lib/server/account";
import { oneOf, pageOf, param } from "@/lib/server/list-params";
import { requireUser } from "@/lib/server/user-auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "سفارش‌های من" };
// per-customer page (session + live data)
export const instant = false;

const TAB_LABELS: Record<OrderTab, string> = { all: "همه", active: "جاری", delivered: "تحویل‌شده", cancelled: "لغوشده" };

const EMPTY: Record<OrderTab, { title: string; text: string }> = {
  all: { title: "هنوز سفارشی ثبت نکرده‌اید", text: "پس از اولین خرید، وضعیت آماده‌سازی و ارسال سفارش را همین‌جا دنبال کنید." },
  active: { title: "سفارش در جریانی ندارید", text: "همه‌ی سفارش‌های شما تحویل یا بسته شده‌اند." },
  delivered: { title: "سفارش تحویل‌شده‌ای ندارید", text: "سفارش‌هایی که به دستتان برسد این‌جا فهرست می‌شوند." },
  cancelled: { title: "سفارش لغوشده‌ای ندارید", text: "خوشحالیم که همه‌ی سفارش‌هایتان پابرجاست." },
};

export default async function OrdersPage({ searchParams }: PageProps<"/users/orders">) {
  const user = await requireUser("/users/orders");
  const params = await searchParams;
  const tab = oneOf(param(params, "status"), ORDER_TABS) ?? "all";
  const page = pageOf(params);
  const [counts, { orders, pages }] = await Promise.all([getOrderTabCounts(user.id), getOrders(user.id, tab, page)]);

  const hrefFor = (t: OrderTab, p = 1) => {
    const q = new URLSearchParams();
    if (t !== "all") q.set("status", t);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return `/users/orders${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageTitle title="سفارش‌های من" description="وضعیت آماده‌سازی و ارسال، اقلام و فاکتور هر سفارش را این‌جا ببینید." />

      <div className="no-scrollbar -mx-1 mb-5 flex gap-1.5 overflow-x-auto px-1" role="tablist" aria-label="وضعیت سفارش">
        {ORDER_TABS.map((t) => {
          const active = t === tab;
          return (
            <Link
              key={t}
              href={hrefFor(t)}
              role="tab"
              aria-selected={active}
              scroll={false}
              className={cn(
                "flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-bold transition",
                active ? "bg-ink text-white" : "bg-milk text-ink/75 ring-1 ring-border hover:text-ink hover:ring-ink/30",
              )}
            >
              {TAB_LABELS[t]}
              <span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[0.7rem] font-black", active ? "bg-white/15" : "bg-cream")}>{toFa(counts[t])}</span>
            </Link>
          );
        })}
      </div>

      {orders.length ? (
        <div className="space-y-3">
          {orders.map((o) => (
            <OrderCard key={o.number} order={o} />
          ))}
        </div>
      ) : (
        <Panel>
          <EmptyState
            icon={PackageSearch}
            {...EMPTY[tab]}
            action={
              tab === "all" ? (
                <Link href="/products" className={buttonClass.primary}>
                  دیدن محصولات <ArrowLeft className="size-4" />
                </Link>
              ) : (
                <Link href={hrefFor("all")} className={buttonClass.outline}>
                  همه‌ی سفارش‌ها
                </Link>
              )
            }
          />
        </Panel>
      )}

      <Pager page={page} pages={pages} href={(p) => hrefFor(tab, p)} />
    </>
  );
}
