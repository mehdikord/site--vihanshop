"use server";

import { z } from "zod";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { zOptionalText } from "@/lib/validation";

/** Recomputes the cached rating average / count of products from approved reviews. */
async function syncRatings(productIds: bigint[]) {
  for (const productId of new Set(productIds)) {
    const agg = await db.productReview.aggregate({ where: { productId, status: "approved" }, _avg: { rating: true }, _count: { _all: true } });
    await db.product.update({
      where: { id: productId },
      data: { ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewsCount: agg._count._all },
    });
  }
}

const zIds = z.array(z.coerce.number().int().positive()).min(1).max(200);

export async function setReviewStatusAction(ids: number[], status: "approved" | "rejected" | "pending") {
  return adminAction(async () => {
    const v = validate(zIds, ids);
    if ("error" in v) return v.error;
    if (!["approved", "rejected", "pending"].includes(status)) return fail("وضعیت نامعتبر");
    const where = { id: { in: v.data.map(BigInt) } };
    const rows = await db.productReview.findMany({ where, select: { productId: true } });
    await db.productReview.updateMany({ where, data: { status } });
    await syncRatings(rows.map((r) => r.productId));
    invalidate("reviews", "catalog");
    const label = status === "approved" ? "تایید" : status === "rejected" ? "رد" : "به حالت در انتظار منتقل";
    return ok(`${rows.length.toLocaleString("fa-IR")} نظر ${label} شد`);
  });
}

const replySchema = z.object({
  id: z.coerce.number().int().positive(),
  reply: zOptionalText(3000, "پاسخ"),
  approve: z.boolean().optional(),
});

export async function replyReviewAction(input: z.input<typeof replySchema>) {
  return adminAction(async () => {
    const v = validate(replySchema, input);
    if ("error" in v) return v.error;
    const review = await db.productReview.update({
      where: { id: BigInt(v.data.id) },
      data: { adminReply: v.data.reply, ...(v.data.approve && { status: "approved" }) },
      select: { productId: true },
    });
    if (v.data.approve) await syncRatings([review.productId]);
    invalidate("reviews", "catalog");
    return ok(v.data.reply ? "پاسخ ثبت شد" : "پاسخ حذف شد");
  });
}

export async function deleteReviewsAction(ids: number[]) {
  return adminAction(async () => {
    const v = validate(zIds, ids);
    if ("error" in v) return v.error;
    const where = { id: { in: v.data.map(BigInt) } };
    const rows = await db.productReview.findMany({ where, select: { productId: true } });
    await db.productReview.deleteMany({ where });
    await syncRatings(rows.map((r) => r.productId));
    invalidate("reviews", "catalog");
    return ok("نظر حذف شد");
  });
}
