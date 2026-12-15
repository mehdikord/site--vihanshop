"use server";

import { z } from "zod";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { slugify } from "@/lib/slug";
import { TONE_VALUES } from "@/lib/tones";
import { zBool, zInt, zOptionalId, zOptionalText, zRequired, zSlug } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  name: zRequired(100, "نام دسته‌بندی"),
  slug: z.union([zSlug, z.literal("")]).optional(),
  tagline: zOptionalText(255, "شعار"),
  tone: z.enum(TONE_VALUES, { error: "رنگ پس‌زمینه نامعتبر است" }),
  imageId: zOptionalId,
  parentId: zOptionalId,
  sortOrder: zInt(0, 100000, "ترتیب"),
  isActive: zBool,
  metaTitle: zOptionalText(255, "عنوان سئو"),
  metaDescription: zOptionalText(500, "توضیحات سئو"),
});

export type CategoryInput = z.input<typeof schema>;

export async function saveCategoryAction(input: CategoryInput) {
  return adminAction(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const { id, slug, imageId, parentId, ...rest } = v.data;
    const finalSlug = slug || slugify(rest.name);
    if (!finalSlug) return fail("نامک معتبر نیست", { slug: "نامک را وارد کنید" });
    if (id && parentId === id) return fail("دسته‌بندی نمی‌تواند والد خودش باشد", { parentId: "والد نامعتبر است" });

    const data = { ...rest, slug: finalSlug, imageId: imageId ? BigInt(imageId) : null, parentId: parentId ? BigInt(parentId) : null };
    if (id) await db.category.update({ where: { id: BigInt(id) }, data });
    else await db.category.create({ data });
    invalidate("catalog");
    return ok(id ? "دسته‌بندی به‌روز شد" : "دسته‌بندی ساخته شد");
  });
}

export async function toggleCategoryAction(id: number, isActive: boolean) {
  return adminAction(async () => {
    await db.category.update({ where: { id: BigInt(id) }, data: { isActive: !!isActive } });
    invalidate("catalog");
    return ok(isActive ? "دسته‌بندی فعال شد" : "دسته‌بندی غیرفعال شد");
  });
}

export async function deleteCategoryAction(id: number) {
  return adminAction(async () => {
    const count = await db.product.count({ where: { categoryId: BigInt(id) } });
    if (count) return fail(`این دسته‌بندی ${count.toLocaleString("fa-IR")} محصول دارد؛ ابتدا محصولات را به دسته‌ی دیگری منتقل کنید`);
    await db.category.delete({ where: { id: BigInt(id) } });
    invalidate("catalog");
    return ok("دسته‌بندی حذف شد");
  });
}
