import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { FilterSelect, SearchBox, TabFilter } from "@/components/admin/controls";
import { Pagination } from "@/components/admin/pagination";
import { Badge, Card, EmptyState, PageHeader, Table, Td, Th, Tr } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { faDateTime, faRelative, formatNumber, toEn, toFa } from "@/lib/format";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, orderStatusMeta, paymentMethodTitle, paymentStatusMeta } from "@/lib/order-meta";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { oneOf, pageOf, param, searchText, type SearchParams } from "@/lib/server/list-params";

export const metadata: Metadata = { title: "سفارش‌ها" };
// per-request admin page (session + live data)
export const instant = false;

const PER_PAGE = 20;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const status = oneOf(param(params, "status"), ORDER_STATUSES);
  const payment = oneOf(param(params, "payment"), PAYMENT_STATUSES);
  const method = oneOf(param(params, "method"), PAYMENT_METHODS);
  const q = toEn(searchText(params));
  const page = pageOf(params);

  const where: Prisma.OrderWhereInput = {
    ...(status && { status }),
    ...(payment && { paymentStatus: payment }),
    ...(method && { paymentMethod: method }),
    ...(q && { OR: [{ number: { contains: q } }, { phone: { contains: q } }, { firstName: { contains: q } }, { lastName: { contains: q } }, { trackingCode: { contains: q } }] }),
  };

  const [rows, total, groups] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        number: true,
        firstName: true,
        lastName: true,
        phone: true,
        city: true,
        total: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => groups.find((g) => g.status === s)?._count._all ?? 0;
  const all = groups.reduce((s, g) => s + g._count._all, 0);

  return (
    <>
      <PageHeader tour="orders" title="سفارش‌ها" description="سفارش‌های ثبت‌شده در فروشگاه؛ وضعیت ارسال و پرداخت را از صفحه‌ی هر سفارش مدیریت کنید." />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 p-4">
          <TabFilter tour="order-tabs" param="status" options={[{ value: "", label: "همه", count: all }, ...ORDER_STATUSES.map((s) => ({ value: s, label: orderStatusMeta[s].label, count: count(s) }))]} />
          <span className="flex-1" />
          <FilterSelect tour="payment-status" param="payment" label="وضعیت پرداخت" allLabel="همه پرداخت‌ها" options={PAYMENT_STATUSES.map((s) => ({ value: s, label: paymentStatusMeta[s].label }))} />
          <FilterSelect tour="payment-method" param="method" label="روش پرداخت" allLabel="همه روش‌ها" options={PAYMENT_METHODS.map((s) => ({ value: s, label: paymentMethodTitle(s) }))} />
          <SearchBox tour="order-search" placeholder="شماره سفارش، نام یا موبایل…" />
        </div>
        {rows.length === 0 ? (
          <EmptyState tour="order-empty" icon={ShoppingCart} title="سفارشی پیدا نشد" description="سفارش‌های جدید فروشگاه اینجا نمایش داده می‌شوند." />
        ) : (
          <Table className="min-w-[56rem]">
            <thead data-tour="order-table">
              <tr>
                <Th>سفارش</Th>
                <Th>مشتری</Th>
                <Th className="text-center">اقلام</Th>
                <Th>مبلغ (تومان)</Th>
                <Th>پرداخت</Th>
                <Th>وضعیت</Th>
                <Th>تاریخ</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o, i) => (
                <Tr tour={i === 0 ? "order-row" : undefined} key={String(o.id)}>
                  <Td tour={i === 0 ? "order-number" : undefined}>
                    <Link href={`/admins/orders/${o.id}`} className="font-extrabold text-ink hover:text-coral" dir="ltr">
                      {o.number}
                    </Link>
                  </Td>
                  <Td tour={i === 0 ? "order-customer" : undefined}>
                    <p className="font-bold text-ink">
                      {o.firstName} {o.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <span dir="ltr">{toFa(o.phone)}</span> · {o.city}
                    </p>
                  </Td>
                  <Td tour={i === 0 ? "order-items" : undefined} className="text-center">{toFa(o._count.items)}</Td>
                  <Td tour={i === 0 ? "order-total" : undefined} className="font-bold text-ink">{formatNumber(o.total)}</Td>
                  <Td tour={i === 0 ? "order-payment" : undefined}>
                    <div className="flex flex-col items-start gap-1">
                      <Badge tone={paymentStatusMeta[o.paymentStatus].tone}>{paymentStatusMeta[o.paymentStatus].label}</Badge>
                      <span className="text-[0.7rem] text-muted-foreground">{paymentMethodTitle(o.paymentMethod)}</span>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "order-status" : undefined}>
                    <Badge tone={orderStatusMeta[o.status].tone} dot>
                      {orderStatusMeta[o.status].label}
                    </Badge>
                  </Td>
                  <Td tour={i === 0 ? "order-date" : undefined} className="whitespace-nowrap text-xs text-muted-foreground" title={faDateTime(o.createdAt)}>
                    {faRelative(o.createdAt)}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination tour="pagination" basePath="/admins/orders" params={params} page={page} perPage={PER_PAGE} total={total} />
      </Card>
    </>
  );
}
