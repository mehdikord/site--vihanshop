"use server";

import { z } from "zod";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { slugify } from "@/lib/slug";
import { zInt, zOptionalId, zOptionalText, zRequired, zSlug } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  name: zRequired(100, "نام"),
  slug: z.union([zSlug.max(120, "نامک حداکثر ۱۲۰ کاراکتر است"), z.literal("")]).optional(),
  description: zOptionalText(500, "توضیحات"),
  sortOrder: zInt(0, 100000, "ترتیب"),
});

export async function savePostCategoryAction(input: z.input<typeof schema>) {
  return adminAction(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const { id, slug, ...rest } = v.data;
    const finalSlug = slug || slugify(rest.name, 120);
    if (!finalSlug) return fail("نامک معتبر نیست", { slug: "نامک را وارد کنید" });
    const data = { ...rest, slug: finalSlug };
    if (id) await db.postCategory.update({ where: { id: BigInt(id) }, data });
    else await db.postCategory.create({ data });
    invalidate("blog");
    return ok(id ? "دسته‌بندی به‌روز شد" : "دسته‌بندی ساخته شد");
  });
}

export async function deletePostCategoryAction(id: number) {
  return adminAction(async () => {
    // posts stay, they just become uncategorized (onDelete: SetNull)
    await db.postCategory.delete({ where: { id: BigInt(id) } });
    invalidate("blog");
    return ok("دسته‌بندی حذف شد");
  });
}
