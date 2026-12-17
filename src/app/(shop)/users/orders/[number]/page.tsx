import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CreditCard, MapPin, PackageOpen, ReceiptText, StickyNote, Truck, UserRound } from "lucide-react";
import { BuyAgainButton, CancelOrderButton, CopyButton } from "@/components/account/order-actions";
import { OrderStatusPill, OrderTracker, PageTitle, Panel, PanelHeader, PaymentPill, buttonClass } from "@/components/account/ui";
import { faDateTime, formatNumber, formatPrice, toFa } from "@/lib/format";
import { paymentMethodTitle } from "@/lib/order-meta";
import { getOrderDetail } from "@/lib/server/account";
import { InstallmentPayment } from "@/components/checkout/installment-payment";
import { OrderAdjustments } from "@/components/checkout/order-adjustments";
import { canPayInInstallments } from "@/lib/payment";
import { requireUser } from "@/lib/server/user-auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "جزئیات سفارش" };
// per-customer page (session + live data)
export const instant = false;

export default async function OrderPage({ params }: PageProps<"/users/orders/[number]">) {
  const { number } = await params;
  const user = await requireUser(`/users/orders/${number}`);
  const order = await getOrderDetail(user.id, decodeURIComponent(number));
  if (!order) notFound();

  const canCancel = order.status === "pending" && order.paymentStatus !== "paid";

  return (
    <>
      <PageTitle
        back={{ href: "/users/orders", label: "سفارش‌های من" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span>
              سفارش{" "}
              <span dir="ltr" className="tracking-wide">
                {toFa(order.number)}
              </span>
            </span>
            <OrderStatusPill status={order.status} className="text-sm" />
          </span>
        }
        description={`ثبت‌شده در ${faDateTime(order.createdAt)}`}
        actions={
          <>
            <Link href={`/users/invoices/${order.number}`} className={buttonClass.outline}>
              <ReceiptText className="size-4" /> فاکتور
            </Link>
            <BuyAgainButton items={order.items} />
          </>
        }
      />

      <Panel className="mb-6 border-0 bg-sand/70 md:p-7">
        <OrderTracker status={order.status} />
        {order.trackingCode && order.status !== "cancelled" && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-milk px-4 py-3">
            <p className="text-sm text-ink/75">
              کد رهگیری مرسوله ({order.shippingTitle}):{" "}
              <b dir="ltr" className="font-black tracking-wider text-ink">
                {toFa(order.trackingCode)}
              </b>
            </p>
            <CopyButton value={order.trackingCode} label="کپی کد" />
          </div>
        )}
      </Panel>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        {/* items */}
        <Panel className="p-0 md:p-0">
          <PanelHeader title={`اقلام سفارش (${toFa(order.itemsCount)} کالا)`} icon={PackageOpen} className="mb-0 p-5 md:px-6" />
          <ul>
            {order.items.map((item) => {
              const content = (
                <>
                  <span className="relative size-18 shrink-0 overflow-hidden rounded-2xl bg-sand md:size-20">
                    {item.image ? <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" /> : <PackageOpen className="absolute inset-0 m-auto size-6 text-ink/40" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-extrabold leading-6 text-ink">{item.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{toFa(item.quantity)} عدد</span>
                      <span>
                        واحد: {item.discountPercent > 0 && <s className="me-1">{formatNumber(item.unitPrice)}</s>}
                        {formatNumber(item.unitFinalPrice)}
                      </span>
                      {item.discountPercent > 0 && <span className="rounded-full bg-coral/10 px-2 py-0.5 font-bold text-coral">٪{toFa(item.discountPercent)} تخفیف</span>}
                    </span>
                  </span>
                  <span className="shrink-0 text-end text-sm font-black text-ink">
                    {formatNumber(item.lineTotal)}
                    <span className="block text-[0.65rem] font-medium text-muted-foreground">تومان</span>
                  </span>
                </>
              );
              return (
                <li key={item.id} className="border-t border-border/80">
                  {item.slug ? (
                    <Link href={`/products/${item.slug}`} className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-cream md:px-6">
                      {content}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3.5 px-5 py-4 md:px-6">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="space-y-6">
          {/* payment */}
          <Panel>
            <PanelHeader title="پرداخت" icon={CreditCard} action={<PaymentPill status={order.paymentStatus} />} />
            <dl className="space-y-2.5 text-sm">
              <Row label="روش پرداخت" value={paymentMethodTitle(order.paymentMethod)} />
              <Row label="جمع کالاها" value={formatPrice(order.subtotal)} />
              <OrderAdjustments order={order} />
              <Row label="هزینه ارسال" value={order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)} />
              <div className="flex items-center justify-between rounded-2xl bg-ink px-4 py-3.5 text-white">
                <dt className="text-sm font-bold">مبلغ کل</dt>
                <dd className="text-lg font-black text-apricot">{formatPrice(order.total)}</dd>
              </div>
              {order.paidAt && <p className="pt-1 text-xs text-muted-foreground">پرداخت در {faDateTime(order.paidAt)}</p>}
            </dl>
            {canPayInInstallments(order) && <InstallmentPayment number={order.number} url={order.paymentLink} />}
          </Panel>

          {/* delivery */}
          <Panel>
            <PanelHeader title="تحویل گیرنده" icon={Truck} />
            <ul className="space-y-3 text-sm leading-7 text-ink/80">
              <li className="flex gap-2.5">
                <UserRound className="mt-1 size-4 shrink-0 text-muted-foreground" />
                <span>
                  <b className="text-ink">
                    {order.firstName} {order.lastName}
                  </b>
                  <span className="ms-2 inline-block text-muted-foreground">
                    <bdi dir="ltr">{toFa(order.phone)}</bdi>
                  </span>
                </span>
              </li>
              <li className="flex gap-2.5">
                <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" />
                <span>
                  {order.province}، {order.city}، {order.address}
                  <span className="mt-0.5 block text-xs text-muted-foreground">کد پستی {toFa(order.postalCode)}</span>
                </span>
              </li>
              <li className="flex gap-2.5">
                <Truck className="mt-1 size-4 shrink-0 text-muted-foreground" />
                <span>{order.shippingTitle}</span>
              </li>
              {order.note && (
                <li className="flex gap-2.5">
                  <StickyNote className="mt-1 size-4 shrink-0 text-muted-foreground" />
                  <span>{order.note}</span>
                </li>
              )}
            </ul>
          </Panel>

          {canCancel && (
            <div className="flex items-center justify-between gap-3 rounded-[1.5rem] border border-dashed border-border px-4 py-3">
              <p className="text-xs leading-6 text-muted-foreground">تا پیش از شروع آماده‌سازی می‌توانید سفارش را لغو کنید.</p>
              <CancelOrderButton number={order.number} className="shrink-0 whitespace-nowrap" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Row({ label, value, valueClass = "text-ink" }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-bold", valueClass)}>{value}</dd>
    </div>
  );
}
