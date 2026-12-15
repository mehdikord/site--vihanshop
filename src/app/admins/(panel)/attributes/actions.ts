"use server";

import { z } from "zod";
import { adminAction, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { SWATCH_RE } from "@/lib/tones";
import { zInt, zOptionalId, zRequired } from "@/lib/validation";

const colorSchema = z.object({
  id: zOptionalId,
  name: zRequired(50, "نام رنگ"),
  hex: z.string().trim().regex(SWATCH_RE, "کد رنگ معتبر نیست (مثال: #f4502c یا linear-gradient(...))"),
  sortOrder: zInt(0, 100000, "ترتیب"),
});

const materialSchema = z.object({
  id: zOptionalId,
  name: zRequired(50, "نام جنس"),
  sortOrder: zInt(0, 100000, "ترتیب"),
});

export async function saveColorAction(input: z.input<typeof colorSchema>) {
  return adminAction(async () => {
    const v = validate(colorSchema, input);
    if ("error" in v) return v.error;
    const { id, ...data } = v.data;
    if (id) await db.color.update({ where: { id: BigInt(id) }, data });
    else await db.color.create({ data });
    invalidate("catalog");
    return ok(id ? "رنگ به‌روز شد" : "رنگ اضافه شد");
  });
}

export async function deleteColorAction(id: number) {
  return adminAction(async () => {
    await db.color.delete({ where: { id: BigInt(id) } });
    invalidate("catalog");
    return ok("رنگ حذف شد");
  });
}

export async function saveMaterialAction(input: z.input<typeof materialSchema>) {
  return adminAction(async () => {
    const v = validate(materialSchema, input);
    if ("error" in v) return v.error;
    const { id, ...data } = v.data;
    if (id) await db.material.update({ where: { id: BigInt(id) }, data });
    else await db.material.create({ data });
    invalidate("catalog");
    return ok(id ? "جنس به‌روز شد" : "جنس اضافه شد");
  });
}

export async function deleteMaterialAction(id: number) {
  return adminAction(async () => {
    await db.material.delete({ where: { id: BigInt(id) } });
    invalidate("catalog");
    return ok("جنس حذف شد");
  });
}
