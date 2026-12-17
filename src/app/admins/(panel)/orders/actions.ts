"use server";

import { z } from "zod";
import { canPayInInstallments, validSnappPayLink } from "@/lib/payment";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/order-meta";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { UserError } from "@/lib/server/errors";
import { zOptionalText } from "@/lib/validation";

const schema = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(ORDER_STATUSES),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  paymentLink: z.string().trim().max(1024, "لینک بیش از حد طولانی است").refine(
    (link) => !link || validSnappPayLink(link), "لینک امن و اختصاصی پرداخت از دامنه snapppay.ir را وارد کنید",
  ),
  trackingCode: zOptionalText(60, "کد رهگیری"),
  adminNote: zOptionalText(5000, "یادداشت"),
});

export async function updateOrderAction(input: z.input<typeof schema>) {
  return adminAction(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const d = v.data;

    const changedStock = await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: BigInt(d.id) }, include: { items: { select: { productId: true, quantity: true, productName: true } } } });
      if (!order) throw new UserError("سفارش پیدا نشد");

      const wasCancelled = order.status === "cancelled";
      const nowCancelled = d.status === "cancelled";
      let stockChanged = false;

      if (!wasCancelled && nowCancelled) {
        // give the reserved stock back
        for (const item of order.items) {
          if (!item.productId) continue;
          await tx.product.updateMany({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
          await tx.product.updateMany({ where: { id: item.productId, soldCount: { gte: item.quantity } }, data: { soldCount: { decrement: item.quantity } } });
        }
        stockChanged = true;
      } else if (wasCancelled && !nowCancelled) {
        // re-activating a cancelled order reserves its stock again
        for (const item of order.items) {
          if (!item.productId) continue;
          const res = await tx.product.updateMany({ where: { id: item.productId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } } });
          if (res.count !== 1) throw new UserError(`موجودی «${item.productName}» برای فعال‌سازی دوباره‌ی سفارش کافی نیست`);
        }
        stockChanged = true;
      }

      const updated = await tx.order.updateMany({
        where: { id: order.id, status: order.status, paymentStatus: order.paymentStatus, paymentLink: order.paymentLink },
        data: {
          status: d.status,
          paymentStatus: d.paymentStatus,
          paymentLink: canPayInInstallments({ ...d, paymentMethod: order.paymentMethod }) ? d.paymentLink || null : null,
          trackingCode: d.trackingCode,
          adminNote: d.adminNote,
          paidAt: d.paymentStatus === "paid" ? (order.paidAt ?? new Date()) : d.paymentStatus === "unpaid" ? null : order.paidAt,
        },
      });
      if (!updated.count) throw new UserError("وضعیت سفارش تغییر کرده است. صفحه را تازه و دوباره بررسی کنید.");
      return stockChanged;
    });

    if (changedStock) invalidate("catalog");
    return ok("سفارش به‌روز شد");
  });
}

export async function deleteOrderAction(id: number) {
  return adminAction(async () => {
    const order = await db.order.findUnique({ where: { id: BigInt(id) }, select: { status: true, paymentStatus: true } });
    if (!order) return fail("سفارش پیدا نشد");
    if (order.status !== "cancelled") return fail("فقط سفارش‌های لغوشده قابل حذف هستند؛ ابتدا سفارش را لغو کنید");
    if (order.paymentStatus === "paid") return fail("سفارش پرداخت‌شده قابل حذف نیست");
    await db.order.delete({ where: { id: BigInt(id) } });
    return ok("سفارش حذف شد");
  });
}
