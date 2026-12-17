"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { finalPrice } from "@/lib/format";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { sanitizeRichText } from "@/lib/server/html";
import { isSampleSku } from "@/lib/sample-product";
import { slugify } from "@/lib/slug";
import { zBool, zInt, zOptionalId, zOptionalText, zRequired, zSlug } from "@/lib/validation";

const schema = z
  .object({
    id: zOptionalId,
    name: zRequired(200, "نام محصول"),
    slug: z.union([zSlug, z.literal("")]).optional(),
    sku: z
      .string()
      .trim()
      .max(64, "کد کالا حداکثر ۶۴ کاراکتر است")
      .regex(/^[A-Za-z0-9._-]*$/, "کد کالا فقط می‌تواند شامل حروف انگلیسی، عدد، نقطه و خط تیره باشد")
      .optional()
      .default(""),
    shortDescription: zOptionalText(500, "توضیح کوتاه"),
    description: z.string().max(2_000_000, "متن توضیحات بیش از حد طولانی است").optional().default(""),
    features: z.array(z.string().trim().max(200, "هر ویژگی حداکثر ۲۰۰ کاراکتر است")).max(30, "حداکثر ۳۰ ویژگی").default([]),
    specs: z
      .array(z.object({ label: z.string().trim().max(60, "عنوان مشخصه طولانی است"), value: z.string().trim().max(200, "مقدار مشخصه طولانی است") }))
      .max(40, "حداکثر ۴۰ مشخصه")
      .default([]),
    price: zInt(0, 2_000_000_000, "قیمت"),
    discountPercent: zInt(0, 99, "درصد تخفیف"),
    stock: zInt(0, 1_000_000, "موجودی"),
    categoryId: z.coerce.number({ error: "دسته‌بندی را انتخاب کنید" }).int().positive("دسته‌بندی را انتخاب کنید"),
    brandId: zOptionalId,
    colorId: zOptionalId,
    materialId: zOptionalId,
    images: z.array(z.coerce.number().int().positive()).max(20, "حداکثر ۲۰ تصویر").default([]),
    isNew: zBool,
    isBestseller: zBool,
    isDeal: zBool,
    dealEndsAt: z.union([z.iso.datetime({ offset: true }), z.literal(""), z.null()]).optional(),
    status: z.enum(["draft", "published"]),
    metaTitle: zOptionalText(255, "عنوان سئو"),
    metaDescription: zOptionalText(500, "توضیحات سئو"),
  })
  .superRefine((v, ctx) => {
    if (v.isDeal && v.discountPercent <= 0) ctx.addIssue({ code: "custom", path: ["discountPercent"], message: "برای پیشنهاد شگفت‌انگیز، درصد تخفیف را وارد کنید" });
    if (v.status === "published" && finalPrice(v.price, v.discountPercent) <= 0) ctx.addIssue({ code: "custom", path: ["price"], message: "قیمت نهایی محصول منتشرشده باید بیشتر از صفر باشد" });
  });

export type ProductInput = z.input<typeof schema>;

async function nextSku(): Promise<string> {
  const last = await db.product.findFirst({ where: { sku: { startsWith: "VH-" } }, orderBy: { sku: "desc" }, select: { sku: true } });
  const n = last?.sku ? Number.parseInt(last.sku.slice(3), 10) || 0 : 0;
  return `VH-${String(n + 1).padStart(4, "0")}`;
}

export async function saveProductAction(input: ProductInput) {
  return adminAction<{ id: number }>(async () => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const d = v.data;

    const original = d.id ? await db.product.findUnique({ where: { id: BigInt(d.id) }, select: { sku: true } }) : null;
    if (original?.sku && isSampleSku(original.sku)) {
      d.sku = original.sku;
      d.stock = 0;
    } else if (isSampleSku(d.sku)) {
      return fail("این پیشوند برای محصولات نمونه رزرو شده است", { sku: "کد دیگری وارد کنید" });
    }
    const finalSlug = d.slug || slugify(d.name);
    if (!finalSlug) return fail("نامک معتبر نیست", { slug: "نامک را وارد کنید" });

    const images = Array.from(new Set(d.images));
    if (images.length) {
      const found = await db.media.count({ where: { id: { in: images.map(BigInt) }, type: "image" } });
      if (found !== images.length) return fail("برخی تصاویر انتخاب‌شده پیدا نشدند؛ دوباره انتخاب کنید", { images: "تصاویر نامعتبر" });
    }
    if (d.status === "published" && !images.length) return fail("برای انتشار محصول حداقل یک تصویر لازم است", { images: "حداقل یک تصویر انتخاب کنید" });

    const data = {
      name: d.name,
      slug: finalSlug,
      sku: d.sku || (d.id ? null : await nextSku()),
      shortDescription: d.shortDescription,
      description: sanitizeRichText(d.description) || null,
      features: d.features.filter(Boolean),
      specs: d.specs.filter((s) => s.label && s.value),
      price: d.price,
      discountPercent: d.discountPercent,
      finalPrice: finalPrice(d.price, d.discountPercent),
      stock: d.stock,
      categoryId: BigInt(d.categoryId),
      brandId: d.brandId ? BigInt(d.brandId) : null,
      colorId: d.colorId ? BigInt(d.colorId) : null,
      materialId: d.materialId ? BigInt(d.materialId) : null,
      isNew: d.isNew,
      isBestseller: d.isBestseller,
      isDeal: d.isDeal,
      dealEndsAt: d.isDeal && d.dealEndsAt ? new Date(d.dealEndsAt) : null,
      status: d.status,
      metaTitle: d.metaTitle,
      metaDescription: d.metaDescription,
    };
    // keep an existing SKU when the field is cleared on edit
    if (d.id && !d.sku) delete (data as { sku?: unknown }).sku;

    const id = await db.$transaction(async (tx) => {
      const product = d.id ? await tx.product.update({ where: { id: BigInt(d.id) }, data, select: { id: true } }) : await tx.product.create({ data, select: { id: true } });
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (images.length) {
        await tx.productImage.createMany({ data: images.map((mediaId, sortOrder) => ({ productId: product.id, mediaId: BigInt(mediaId), sortOrder })) });
      }
      return Number(product.id);
    });

    invalidate("catalog");
    return ok(d.id ? "محصول ذخیره شد" : "محصول ساخته شد", { id });
  });
}

export async function setProductStatusAction(id: number, status: "draft" | "published") {
  return adminAction(async () => {
    if (status === "published") {
      const p = await db.product.findUnique({ where: { id: BigInt(id) }, select: { finalPrice: true, _count: { select: { images: true } } } });
      if (!p) return fail("محصول پیدا نشد");
      if (!p._count.images || p.finalPrice <= 0) return fail("برای انتشار، محصول باید قیمت و حداقل یک تصویر داشته باشد");
    }
    await db.product.update({ where: { id: BigInt(id) }, data: { status: status === "published" ? "published" : "draft" } });
    invalidate("catalog");
    return ok(status === "published" ? "محصول منتشر شد" : "محصول به پیش‌نویس منتقل شد");
  });
}

export async function deleteProductAction(id: number, redirectTo?: string) {
  const result = await adminAction(async () => {
    // order history keeps its own snapshot of the product (order_items.product_id is set to null)
    await db.product.delete({ where: { id: BigInt(id) } });
    invalidate("catalog", "reviews");
    return ok("محصول حذف شد");
  });
  if (result.ok && redirectTo === "list") redirect("/admins/products");
  return result;
}

export async function duplicateProductAction(id: number) {
  const result = await adminAction<{ id: number }>(async () => {
    const p = await db.product.findUnique({ where: { id: BigInt(id) }, include: { images: { orderBy: { sortOrder: "asc" } } } });
    if (!p) return fail("محصول پیدا نشد");
    if (isSampleSku(p.sku)) return fail("برای کالای واقعی از گزینه محصول جدید استفاده کنید");
    let slug = `${p.slug}-copy`;
    for (let i = 2; await db.product.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${p.slug}-copy-${i}`;
    const copy = await db.product.create({
      data: {
        categoryId: p.categoryId,
        brandId: p.brandId,
        colorId: p.colorId,
        materialId: p.materialId,
        name: `${p.name} (کپی)`,
        slug,
        sku: await nextSku(),
        shortDescription: p.shortDescription,
        description: p.description,
        features: p.features ?? [],
        specs: p.specs ?? [],
        price: p.price,
        discountPercent: p.discountPercent,
        finalPrice: p.finalPrice,
        stock: p.stock,
        isNew: p.isNew,
        isBestseller: false,
        isDeal: false,
        status: "draft",
        metaTitle: p.metaTitle,
        metaDescription: p.metaDescription,
        images: { create: p.images.map((i) => ({ mediaId: i.mediaId, sortOrder: i.sortOrder })) },
      },
      select: { id: true },
    });
    return ok("یک کپی پیش‌نویس از محصول ساخته شد", { id: Number(copy.id) });
  });
  if (result.ok && result.data) redirect(`/admins/products/${result.data.id}`);
  return result;
}
