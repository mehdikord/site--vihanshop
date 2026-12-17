"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { nonSampleProduct } from "@/lib/sample-product";
import { db } from "@/lib/server/db";
import { hasBought } from "@/lib/server/account";
import { rateLimit, requestMeta } from "@/lib/server/security";
import { getCurrentUser } from "@/lib/server/user-auth";
import { zOptionalText, zText } from "@/lib/validation";

const schema = z.object({
  productId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, "امتیاز را انتخاب کنید").max(5),
  name: zOptionalText(60, "نام"),
  title: zOptionalText(120, "عنوان"),
  body: zText(2000, "متن نظر").min(10, "لطفاً نظر خود را کمی کامل‌تر بنویسید (حداقل ۱۰ کاراکتر)"),
  // honeypot: real visitors never see or fill this field
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ReviewInput = z.input<typeof schema>;

/**
 * Stores a review as "pending"; it shows up on the site after an admin approves it.
 * Signed-in customers get it linked to their account (and a "verified buyer" badge when
 * they received the product); guests can still write one.
 */
export async function submitReviewAction(input: ReviewInput): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "_")] ??= issue.message;
    // a filled honeypot looks like success to the bot, but nothing is stored
    if (errors.website) return { ok: true, message: "نظر شما ثبت شد و پس از بررسی نمایش داده می‌شود." };
    return { ok: false, message: "لطفاً خطاهای فرم را برطرف کنید", errors };
  }

  const { ip } = await requestMeta();
  if (!rateLimit(`review:ip:${ip}`, 6, 60 * 60_000).ok || !rateLimit(`review:${ip}:${parsed.data.productId}`, 1, 10 * 60_000).ok) {
    return { ok: false, message: "تعداد نظرهای ثبت‌شده از شما زیاد است؛ کمی بعد دوباره تلاش کنید." };
  }

  const product = await db.product.findFirst({
    where: { ...nonSampleProduct, id: BigInt(parsed.data.productId), status: "published" },
    select: { id: true },
  });
  if (!product) return { ok: false, message: "محصول پیدا نشد" };

  const { rating, name, title, body } = parsed.data;
  const user = await getCurrentUser();
  const verified = user ? await hasBought(user.id, parsed.data.productId) : false;
  await db.productReview.create({
    data: {
      productId: product.id,
      userId: user ? BigInt(user.id) : null,
      isVerifiedBuyer: verified,
      rating,
      // stored as plain text; React escapes it on render
      authorName: name ?? (user?.fullName || "کاربر ویهان"),
      title,
      body,
      status: "pending",
      ipAddress: ip,
    },
  });

  return {
    ok: true,
    message: user ? "نظر شما ثبت شد و پس از بررسی نمایش داده می‌شود. وضعیتش را در «دیدگاه‌های من» ببینید." : "نظر شما ثبت شد و پس از بررسی نمایش داده می‌شود. ممنون از همراهی‌تان 🌿",
  };
}
