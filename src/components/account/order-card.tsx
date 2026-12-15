import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { OrderCardData } from "@/lib/server/account";
import { faDate, formatNumber, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { OrderStatusPill, OrderThumbs, PaymentPill } from "./ui";

/** One order in a list: the whole card links to the order page. */
export function OrderCard({ order, className }: { order: OrderCardData; className?: string }) {
  return (
    <Link
      href={`/users/orders/${order.number}`}
      className={cn(
        "group grid gap-4 rounded-[1.5rem] border border-border/80 bg-milk p-4 transition hover:border-ink/25 hover:shadow-[0_18px_40px_-30px_rgba(31,25,21,0.6)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center md:p-5",
        order.status === "cancelled" && "bg-milk/60",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span dir="ltr" className="text-base font-black tracking-wide text-ink">
            {toFa(order.number)}
          </span>
          <OrderStatusPill status={order.status} />
          {order.status !== "cancelled" && order.paymentStatus !== "unpaid" && <PaymentPill status={order.paymentStatus} />}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {faDate(order.createdAt)}، {toFa(order.itemsCount)} کالا، {order.shippingTitle}
        </p>
        <div className="mt-3.5">
          <OrderThumbs thumbs={order.thumbs} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-dashed border-border pt-3.5 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
        <p className="text-start sm:text-end">
          <span className="block text-[0.7rem] text-muted-foreground">مبلغ سفارش</span>
          <span className="text-lg font-black text-ink">
            {formatNumber(order.total)} <span className="text-xs font-medium text-muted-foreground">تومان</span>
          </span>
        </p>
        <span className="inline-flex h-10 items-center gap-1 rounded-full bg-cream px-4 text-xs font-extrabold text-ink transition group-hover:bg-ink group-hover:text-white">
          جزئیات سفارش <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
