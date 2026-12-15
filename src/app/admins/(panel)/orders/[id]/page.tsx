import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Phone, StickyNote, Truck, User } from "lucide-react";
import { Badge, Card, CardHeader, PageHeader, Table, Td, Th, Thumb, Tr } from "@/components/admin/ui";
import { faDateTime, formatNumber, toFa } from "@/lib/format";
import { orderStatusMeta, paymentMethodTitle, paymentStatusMeta } from "@/lib/order-meta";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { idParam } from "@/lib/server/list-params";
import { OrderControls } from "./order-controls";

export const metadata: Metadata = { title: "جزئیات سفارش" };
// per-request admin page (session + live data)
export const instant = false;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = idParam((await params).id);
  if (!id) notFound();
  const order = await db.order.findUnique({ where: { id }, include: { items: { orderBy: { id: "asc" } } } });
  if (!order) notFound();

  const items = order.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <>
      <PageHeader
        back={{ href: "/admins/orders", label: "سفارش‌ها" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span dir="ltr">سفارش {order.number}</span>
            <Badge tone={orderStatusMeta[order.status].tone} dot>
              {orderStatusMeta[order.status].label}
            </Badge>
            <Badge tone={paymentStatusMeta[order.paymentStatus].tone}>{paymentStatusMeta[order.paymentStatus].label}</Badge>
          </span>
        }
        description={`ثبت در ${faDateTime(order.createdAt)} · ${toFa(items)} کالا · ${paymentMethodTitle(order.paymentMethod)}`}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="اقلام سفارش" />
            <Table className="min-w-[36rem]">
              <thead>
                <tr>
                  <Th>کالا</Th>
                  <Th className="text-center">تعداد</Th>
                  <Th>قیمت واحد</Th>
                  <Th>جمع (تومان)</Th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((i) => (
                  <Tr key={String(i.id)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Thumb src={i.productImage} />
                        <div className="min-w-0">
                          {i.productId ? (
                            <Link href={`/admins/products/${i.productId}`} className="font-bold text-ink hover:text-coral">
                              {i.productName}
                            </Link>
                          ) : (
                            <span className="font-bold text-ink">{i.productName}</span>
                          )}
                          {!i.productId && <p className="text-xs text-muted-foreground">محصول حذف شده است</p>}
                        </div>
                      </div>
                    </Td>
                    <Td className="text-center font-bold">{toFa(i.quantity)}</Td>
                    <Td>
                      {formatNumber(i.unitFinalPrice)}
                      {i.discountPercent > 0 && (
                        <span className="ms-1.5 text-xs text-muted-foreground">
                          <s>{formatNumber(i.unitPrice)}</s> ({toFa(i.discountPercent)}٪)
                        </span>
                      )}
                    </Td>
                    <Td className="font-bold text-ink">{formatNumber(i.lineTotal)}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <dl className="ms-auto max-w-sm space-y-2 border-t border-border/70 p-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">جمع کالاها</dt>
                <dd className="font-bold">{formatNumber(order.subtotal)} تومان</dd>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-coral">
                  <dt>تخفیف</dt>
                  <dd className="font-bold">{formatNumber(order.discountTotal)}− تومان</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">ارسال ({order.shippingTitle})</dt>
                <dd className="font-bold">{order.shippingCost ? `${formatNumber(order.shippingCost)} تومان` : "رایگان"}</dd>
              </div>
              <div className="flex justify-between rounded-xl bg-ink px-4 py-3 text-white">
                <dt className="font-bold">مبلغ کل</dt>
                <dd className="text-base font-black">{formatNumber(order.total)} تومان</dd>
              </div>
            </dl>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader title="گیرنده" />
              <div className="space-y-3 p-5 text-sm">
                <p className="flex items-center gap-2 font-bold text-ink">
                  <User className="size-4 text-muted-foreground" /> {order.firstName} {order.lastName}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-muted-foreground" />
                  <a href={`tel:${order.phone}`} dir="ltr" className="font-bold text-ink hover:text-coral">
                    {toFa(order.phone)}
                  </a>
                </p>
                <p className="flex gap-2 leading-7 text-ink/80">
                  <MapPin className="mt-1.5 size-4 shrink-0 text-muted-foreground" />
                  <span>
                    {order.province}، {order.city}، {order.address}
                    <br />
                    کد پستی: <span dir="ltr">{toFa(order.postalCode)}</span>
                  </span>
                </p>
              </div>
            </Card>
            <Card>
              <CardHeader title="ارسال و توضیحات" />
              <div className="space-y-3 p-5 text-sm">
                <p className="flex items-center gap-2 text-ink">
                  <Truck className="size-4 text-muted-foreground" /> {order.shippingTitle}
                  {order.trackingCode && (
                    <span className="text-xs text-muted-foreground">
                      · رهگیری: <span dir="ltr">{order.trackingCode}</span>
                    </span>
                  )}
                </p>
                <p className="flex gap-2 leading-7 text-ink/80">
                  <StickyNote className="mt-1.5 size-4 shrink-0 text-muted-foreground" />
                  {order.note || <span className="text-muted-foreground">مشتری توضیحی ننوشته است.</span>}
                </p>
                {order.paidAt && <p className="text-xs text-muted-foreground">زمان پرداخت: {faDateTime(order.paidAt)}</p>}
                {order.ipAddress && (
                  <p className="text-xs text-muted-foreground">
                    IP ثبت سفارش: <span dir="ltr">{order.ipAddress}</span>
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>

        <OrderControls
          key={order.updatedAt.toISOString()}
          order={{
            id: Number(order.id),
            status: order.status,
            paymentStatus: order.paymentStatus,
            trackingCode: order.trackingCode ?? "",
            adminNote: order.adminNote ?? "",
          }}
        />
      </div>
    </>
  );
}
