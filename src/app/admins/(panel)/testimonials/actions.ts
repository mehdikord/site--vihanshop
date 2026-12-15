"use server";

import { z } from "zod";
import { adminAction, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { TONE_VALUES } from "@/lib/tones";
import { zBool, zInt, zOptionalId, zOptionalText, zRequired } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  name: zRequired(100, "نام"),
  city: zOptionalText(60, "شهر"),
  rating: zInt(1, 5, "امتیاز"),
  text: zRequired(1000, "متن نظر"),
  productName: zOptionalText(200, "نام محصول"),
  tone: z.enum(TONE_VALUES, { error: "رنگ پس‌زمینه نامعتبر است" }),
  sortOrder: zInt(0, 100000, "ترتیب"),
  isActive: zBool,
});

export async function saveTestimonialAction(input: z.input<typeof schema>) {
  return adminAction(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const { id, ...data } = v.data;
    if (id) await db.testimonial.update({ where: { id: BigInt(id) }, data });
    else await db.testimonial.create({ data });
    invalidate("testimonials");
    return ok(id ? "نظر مشتری به‌روز شد" : "نظر مشتری اضافه شد");
  });
}

export async function toggleTestimonialAction(id: number, isActive: boolean) {
  return adminAction(async () => {
    await db.testimonial.update({ where: { id: BigInt(id) }, data: { isActive: !!isActive } });
    invalidate("testimonials");
    return ok(isActive ? "در صفحه‌ی اصلی نمایش داده می‌شود" : "از صفحه‌ی اصلی پنهان شد");
  });
}

export async function deleteTestimonialAction(id: number) {
  return adminAction(async () => {
    await db.testimonial.delete({ where: { id: BigInt(id) } });
    invalidate("testimonials");
    return ok("نظر مشتری حذف شد");
  });
}
