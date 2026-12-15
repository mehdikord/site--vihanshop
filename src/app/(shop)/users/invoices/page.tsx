import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ReceiptText } from "lucide-react";
import { EmptyState, PageTitle, Pager, Panel, PaymentPill, buttonClass } from "@/components/account/ui";
import { faDate, formatNumber, toFa } from "@/lib/format";
import { paymentMethodTitle } from "@/lib/order-meta";
import { getInvoices } from "@/lib/server/account";
import { pageOf } from "@/lib/server/list-params";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "فاکتورها" };
// per-customer page (session + live data)
export const instant = false;

export default async function InvoicesPage({ searchParams }: PageProps<"/users/invoices">) {
  const user = await requireUser("/users/invoices");
  const page = pageOf(await searchParams);
  const { invoices, pages, stats, total } = await getInvoices(user.id, page);

  return (
    <>
      <PageTitle title="فاکتورها" description="فاکتور فروش هر سفارش را ببینید، چاپ کنید یا به‌صورت PDF ذخیره کنید." />

      {total > 0 && (
        <dl className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.5rem] bg-ink p-5 text-white">
            <dt className="text-xs text-white/60">پرداخت‌شده ({toFa(stats.paidCount)} فاکتور)</dt>
            <dd className="mt-1 text-2xl font-black text-apricot">
              {formatNumber(stats.paidTotal)} <span className="text-xs font-medium text-white/60">تومان</span>
            </dd>
          </div>
          <div className="rounded-[1.5rem] border border-border/80 bg-milk p-5">
            <dt className="text-xs text-muted-foreground">در انتظار پرداخت ({toFa(stats.unpaidCount)} فاکتور)</dt>
            <dd className="mt-1 text-2xl font-black text-ink">
              {formatNumber(stats.unpaidTotal)} <span className="text-xs font-medium text-muted-foreground">تومان</span>
            </dd>
          </div>
          <div className="rounded-[1.5rem] border border-border/80 bg-milk p-5">
            <dt className="text-xs text-muted-foreground">سود شما از تخفیف‌ها</dt>
            <dd className="mt-1 text-2xl font-black text-coral">
              {formatNumber(stats.savedTotal)} <span className="text-xs font-medium text-muted-foreground">تومان</span>
            </dd>
          </div>
        </dl>
      )}

      {invoices.length ? (
        <Panel className="p-0 md:p-0">
          {/* header row (desktop) */}
          <div className="hidden grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-4 border-b border-border/80 px-6 py-3.5 text-xs font-bold text-muted-foreground md:grid">
            <span>شماره فاکتور</span>
            <span>تاریخ</span>
            <span>مبلغ (تومان)</span>
            <span>وضعیت پرداخت</span>
            <span className="w-24" />
          </div>
          <ul>
            {invoices.map((inv) => (
              <li key={inv.number} className="border-b border-border/60 last:border-0">
                <Link
                  href={`/users/invoices/${inv.number}`}
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-4 transition hover:bg-cream md:grid-cols-[1.2fr_1fr_1fr_1fr_auto] md:px-6"
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sand text-ink">
                      <ReceiptText className="size-4.5" />
                    </span>
                    <span>
                      <span dir="ltr" className="block text-sm font-black tracking-wide text-ink">
                        {toFa(inv.number)}
                      </span>
                      <span className="block text-xs text-muted-foreground md:hidden">{faDate(inv.createdAt)}</span>
                    </span>
                  </span>
                  <span className="hidden text-sm text-ink/80 md:block">{faDate(inv.createdAt)}</span>
                  <span className="text-end text-sm font-black text-ink md:text-start">
                    {formatNumber(inv.total)}
                    <span className="block text-[0.7rem] font-medium text-muted-foreground">
                      {toFa(inv.itemsCount)} کالا، {paymentMethodTitle(inv.paymentMethod)}
                    </span>
                  </span>
                  <span>
                    {inv.status === "cancelled" ? (
                      <span className="inline-flex rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive">باطل‌شده</span>
                    ) : (
                      <PaymentPill status={inv.paymentStatus} />
                    )}
                  </span>
                  <span className="hidden w-24 items-center justify-end gap-0.5 text-xs font-extrabold text-coral md:flex">
                    مشاهده <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      ) : (
        <Panel>
          <EmptyState
            icon={ReceiptText}
            title="هنوز فاکتوری صادر نشده است"
            text="فاکتور هر سفارش بلافاصله پس از ثبت آن این‌جا قرار می‌گیرد."
            action={
              <Link href="/products" className={buttonClass.primary}>
                دیدن محصولات
              </Link>
            }
          />
        </Panel>
      )}

      <Pager page={page} pages={pages} href={(p) => (p > 1 ? `/users/invoices?page=${p}` : "/users/invoices")} />
    </>
  );
}
