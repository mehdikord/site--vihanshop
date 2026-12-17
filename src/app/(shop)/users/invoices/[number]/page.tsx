import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/layout/logo";
import { PrintButton } from "@/components/account/order-actions";
import { PageTitle } from "@/components/account/ui";
import { faDate, faDateTime, formatNumber, toFa } from "@/lib/format";
import { paymentMethodTitle, paymentStatusMeta } from "@/lib/order-meta";
import { getOrderDetail, getProfile } from "@/lib/server/account";
import { getSiteInfo } from "@/lib/server/settings";
import { InstallmentPayment } from "@/components/checkout/installment-payment";
import { OrderAdjustments } from "@/components/checkout/order-adjustments";
import { canPayInInstallments } from "@/lib/payment";
import { requireUser } from "@/lib/server/user-auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "فاکتور فروش" };
// per-customer page (session + live data)
export const instant = false;

export default async function InvoicePage({ params }: PageProps<"/users/invoices/[number]">) {
  const { number } = await params;
  const user = await requireUser(`/users/invoices/${number}`);
  const [order, profile, site] = await Promise.all([getOrderDetail(user.id, decodeURIComponent(number)), getProfile(user.id), getSiteInfo()]);
  if (!order) notFound();

  const cancelled = order.status === "cancelled";
  const paid = order.paymentStatus === "paid";
  const stamp = cancelled ? { text: "باطل شد", tone: "border-destructive text-destructive" } : paid ? { text: "پرداخت شد", tone: "border-emerald-700 text-emerald-700" } : null;

  return (
    <>
      <div data-print-hide>
        <PageTitle
          back={{ href: `/users/orders/${order.number}`, label: "جزئیات سفارش" }}
          title="فاکتور فروش"
          description="برای ذخیره به‌صورت PDF، در پنجره‌ی چاپ گزینه‌ی «Save as PDF» را انتخاب کنید."
          actions={<PrintButton />}
        />
        {canPayInInstallments(order) && <InstallmentPayment number={order.number} url={order.paymentLink} />}
      </div>

      <article className="relative overflow-hidden rounded-[1.75rem] border border-border/80 bg-white p-5 text-ink sm:p-8 md:p-10 print:rounded-none print:border-0 print:p-0">
        {stamp && (
          <span
            aria-hidden="true"
            className={cn("pointer-events-none absolute end-6 top-28 grid size-32 rotate-[-14deg] place-items-center rounded-full border-4 border-double text-center font-display text-2xl opacity-70 md:end-12 md:top-24 md:size-36", stamp.tone)}
          >
            {stamp.text}
          </span>
        )}

        {/* head */}
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-ink pb-6">
          <div className="flex items-center gap-3">
            <LogoMark className="size-14" />
            <div>
              <p className="font-display text-3xl leading-tight">{site.name}</p>
              <p className="text-xs text-muted-foreground">{site.slogan}</p>
            </div>
          </div>
          <div className="text-start sm:text-end">
            <p className="text-2xl font-black">فاکتور فروش</p>
            <dl className="mt-2 space-y-1 text-sm">
              <div className="flex gap-2 sm:justify-end">
                <dt className="text-muted-foreground">شماره:</dt>
                <dd dir="ltr" className="font-black tracking-wide">
                  {toFa(order.number)}
                </dd>
              </div>
              <div className="flex gap-2 sm:justify-end">
                <dt className="text-muted-foreground">تاریخ صدور:</dt>
                <dd className="font-bold">{faDate(order.createdAt)}</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* parties */}
        <div className="grid gap-4 py-6 sm:grid-cols-2">
          <section className="rounded-2xl bg-cream p-4">
            <h2 className="text-xs font-black text-muted-foreground">فروشنده</h2>
            <p className="mt-2 font-extrabold">{site.name}</p>
            <p className="mt-1 text-sm leading-7 text-ink/75">
              {site.address.city}، {site.address.line}
            </p>
            {site.phone.display && (
              <p className="text-sm text-ink/75">
                تلفن: <span dir="ltr">{site.phone.display}</span>
              </p>
            )}
          </section>
          <section className="rounded-2xl bg-cream p-4">
            <h2 className="text-xs font-black text-muted-foreground">خریدار</h2>
            <p className="mt-2 font-extrabold">
              {order.firstName} {order.lastName}
            </p>
            <p className="mt-1 text-sm leading-7 text-ink/75">
              {order.province}، {order.city}، {order.address}
            </p>
            <p className="text-sm text-ink/75">
              کد پستی {toFa(order.postalCode)}، تلفن <span dir="ltr">{toFa(order.phone)}</span>
              {profile.nationalCode && <>، کد ملی {toFa(profile.nationalCode)}</>}
            </p>
          </section>
        </div>

        {/* items */}
        <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <thead>
              <tr className="bg-ink text-white">
                <th className="rounded-s-xl px-3 py-3 text-center font-bold">ردیف</th>
                <th className="px-3 py-3 text-start font-bold">شرح کالا</th>
                <th className="px-3 py-3 text-center font-bold">تعداد</th>
                <th className="px-3 py-3 text-end font-bold">مبلغ واحد</th>
                <th className="px-3 py-3 text-end font-bold">تخفیف</th>
                <th className="rounded-e-xl px-3 py-3 text-end font-bold">مبلغ کل</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="px-3 py-3.5 text-center text-muted-foreground">{toFa(i + 1)}</td>
                  <td className="px-3 py-3.5 font-bold">{item.name}</td>
                  <td className="px-3 py-3.5 text-center">{toFa(item.quantity)}</td>
                  <td className="px-3 py-3.5 text-end tabular-nums">{formatNumber(item.unitPrice)}</td>
                  <td className="px-3 py-3.5 text-end tabular-nums text-coral">{item.discountPercent > 0 ? formatNumber((item.unitPrice - item.unitFinalPrice) * item.quantity) : "—"}</td>
                  <td className="px-3 py-3.5 text-end font-extrabold tabular-nums">{formatNumber(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* totals */}
        <div className="mt-6 flex flex-col-reverse gap-6 sm:flex-row sm:items-end sm:justify-between">
          <dl className="space-y-1.5 text-sm text-ink/75">
            <div className="flex gap-2">
              <dt>روش پرداخت:</dt>
              <dd className="font-bold text-ink">{paymentMethodTitle(order.paymentMethod)}</dd>
            </div>
            <div className="flex gap-2">
              <dt>وضعیت پرداخت:</dt>
              <dd className="font-bold text-ink">{cancelled ? "سفارش لغو شده" : paymentStatusMeta[order.paymentStatus].label}</dd>
            </div>
            {order.paidAt && (
              <div className="flex gap-2">
                <dt>زمان پرداخت:</dt>
                <dd className="font-bold text-ink">{faDateTime(order.paidAt)}</dd>
              </div>
            )}
            <div className="flex gap-2">
              <dt>روش ارسال:</dt>
              <dd className="font-bold text-ink">{order.shippingTitle}</dd>
            </div>
          </dl>

          <dl className="w-full space-y-2 text-sm sm:w-80">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">جمع کل (بدون تخفیف)</dt>
              <dd className="font-bold tabular-nums">{formatNumber(order.subtotal)}</dd>
            </div>
            <OrderAdjustments order={order} />
            <div className="flex justify-between">
              <dt className="text-muted-foreground">هزینه ارسال</dt>
              <dd className="font-bold tabular-nums">{order.shippingCost ? formatNumber(order.shippingCost) : "رایگان"}</dd>
            </div>
            <div className="flex items-center justify-between border-t-2 border-ink pt-3">
              <dt className="font-black">مبلغ قابل پرداخت</dt>
              <dd className="text-xl font-black tabular-nums">
                {formatNumber(order.total)} <span className="text-xs font-medium text-muted-foreground">تومان</span>
              </dd>
            </div>
          </dl>
        </div>

        <footer className="mt-8 border-t border-dashed border-border pt-4 text-center text-xs leading-6 text-muted-foreground">
          این فاکتور به‌صورت الکترونیکی صادر شده است. از خرید شما سپاسگزاریم.
          {site.email && (
            <>
              {" "}
              پشتیبانی: <span dir="ltr">{site.email}</span>
            </>
          )}
        </footer>
      </article>
    </>
  );
}
