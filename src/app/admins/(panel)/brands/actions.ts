"use server";

import { z } from "zod";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { slugify } from "@/lib/slug";
import { zBool, zInt, zOptionalId, zOptionalText, zRequired, zSlug } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  name: zRequired(100, "نام برند"),
  slug: z.union([zSlug, z.literal("")]).optional(),
  description: zOptionalText(1000, "توضیحات"),
  logoId: zOptionalId,
  sortOrder: zInt(0, 100000, "ترتیب"),
  isActive: zBool,
});

export type BrandInput = z.input<typeof schema>;

export async function saveBrandAction(input: BrandInput) {
  return adminAction(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const { id, slug, logoId, ...rest } = v.data;
    const finalSlug = slug || slugify(rest.name);
    if (!finalSlug) return fail("نامک معتبر نیست", { slug: "نامک را وارد کنید" });
    const data = { ...rest, slug: finalSlug, logoId: logoId ? BigInt(logoId) : null };
    if (id) await db.brand.update({ where: { id: BigInt(id) }, data });
    else await db.brand.create({ data });
    invalidate("catalog");
    return ok(id ? "برند به‌روز شد" : "برند ساخته شد");
  });
}

export async function toggleBrandAction(id: number, isActive: boolean) {
  return adminAction(async () => {
    await db.brand.update({ where: { id: BigInt(id) }, data: { isActive: !!isActive } });
    invalidate("catalog");
    return ok(isActive ? "برند فعال شد" : "برند غیرفعال شد");
  });
}

export async function deleteBrandAction(id: number) {
  return adminAction(async () => {
    // products keep working: their brand is simply cleared (onDelete: SetNull)
    await db.brand.delete({ where: { id: BigInt(id) } });
    invalidate("catalog");
    return ok("برند حذف شد");
  });
}
