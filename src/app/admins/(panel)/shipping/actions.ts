"use server";

import { z } from "zod";
import { adminAction, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { zBool, zInt, zOptionalId, zOptionalText, zRequired } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  code: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "کد را وارد کنید")
    .max(40)
    .regex(/^[a-z0-9-]+$/, "کد فقط حروف کوچک انگلیسی، عدد و خط تیره"),
  title: zRequired(100, "عنوان"),
  description: zOptionalText(255, "توضیحات"),
  price: zInt(0, 100_000_000, "هزینه"),
  eta: zOptionalText(100, "زمان تحویل"),
  sortOrder: zInt(0, 100000, "ترتیب"),
  isActive: zBool,
});

export async function saveShippingAction(input: z.input<typeof schema>) {
  return adminAction(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const { id, ...data } = v.data;
    if (id) await db.shippingMethod.update({ where: { id: BigInt(id) }, data });
    else await db.shippingMethod.create({ data });
    invalidate("shipping");
    return ok(id ? "روش ارسال به‌روز شد" : "روش ارسال اضافه شد");
  });
}

export async function toggleShippingAction(id: number, isActive: boolean) {
  return adminAction(async () => {
    await db.shippingMethod.update({ where: { id: BigInt(id) }, data: { isActive: !!isActive } });
    invalidate("shipping");
    return ok(isActive ? "روش ارسال فعال شد" : "روش ارسال غیرفعال شد");
  });
}

export async function deleteShippingAction(id: number) {
  return adminAction(async () => {
    // past orders keep the method title as a snapshot
    await db.shippingMethod.delete({ where: { id: BigInt(id) } });
    invalidate("shipping");
    return ok("روش ارسال حذف شد");
  });
}
