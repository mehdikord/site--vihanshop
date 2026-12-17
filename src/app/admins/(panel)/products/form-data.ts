import "server-only";
import { productImageUrl } from "@/lib/media";
import { toTehranInput } from "@/lib/format";
import { db } from "@/lib/server/db";
import { mediaRefSelect, toMediaRef } from "@/lib/server/media";
import type { ProductFormData, ProductFormOptions } from "./product-form";

/** Categories in tree order; sub categories are labelled "parent › child". */
export async function loadCategoryOptions(): Promise<{ id: bigint; name: string }[]> {
  const rows = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true, parentId: true } });
  const roots = rows.filter((r) => r.parentId === null || !rows.some((p) => p.id === r.parentId));
  return roots.flatMap((root) => [
    { id: root.id, name: root.name },
    ...rows.filter((r) => r.parentId === root.id).map((r) => ({ id: r.id, name: `${root.name} › ${r.name}` })),
  ]);
}

export async function loadProductOptions(): Promise<ProductFormOptions> {
  const [categories, brands, colors, materials] = await Promise.all([
    loadCategoryOptions(),
    db.brand.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } }),
    db.color.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true, hex: true } }),
    db.material.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } }),
  ]);
  const n = <T extends { id: bigint }>(rows: T[]) => rows.map((r) => ({ ...r, id: Number(r.id) }));
  return { categories: n(categories), brands: n(brands), colors: n(colors), materials: n(materials) };
}

export const emptyProduct: ProductFormData = {
  id: null,
  name: "",
  slug: "",
  sku: "",
  shortDescription: "",
  description: "",
  features: [],
  specs: [],
  price: 0,
  discountPercent: 0,
  stock: 0,
  categoryId: null,
  brandId: null,
  colorId: null,
  materialId: null,
  images: [],
  isNew: true,
  isBestseller: false,
  isDeal: false,
  dealEndsAt: "",
  status: "published",
  metaTitle: "",
  metaDescription: "",
  soldCount: 0,
  ratingAvg: 0,
  reviewsCount: 0,
};

export async function loadProduct(id: bigint): Promise<ProductFormData | null> {
  const p = await db.product.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" }, select: { media: { select: mediaRefSelect } } } },
  });
  if (!p) return null;
  const features = Array.isArray(p.features) ? p.features.filter((f): f is string => typeof f === "string") : [];
  const specs = Array.isArray(p.specs)
    ? p.specs.filter((s): s is { label: string; value: string } => !!s && typeof s === "object" && "label" in s && "value" in s).map((s) => ({ label: String(s.label), value: String(s.value) }))
    : [];
  return {
    id: Number(p.id),
    name: p.name,
    slug: p.slug,
    sku: p.sku ?? "",
    shortDescription: p.shortDescription ?? "",
    description: p.description ?? "",
    features,
    specs,
    price: p.price,
    discountPercent: p.discountPercent,
    stock: p.stock,
    categoryId: Number(p.categoryId),
    brandId: p.brandId ? Number(p.brandId) : null,
    colorId: p.colorId ? Number(p.colorId) : null,
    materialId: p.materialId ? Number(p.materialId) : null,
    images: p.images.map(({ media }) => ({ ...toMediaRef(media), url: productImageUrl(media.path) })),
    isNew: p.isNew,
    isBestseller: p.isBestseller,
    isDeal: p.isDeal,
    dealEndsAt: toTehranInput(p.dealEndsAt),
    status: p.status,
    metaTitle: p.metaTitle ?? "",
    metaDescription: p.metaDescription ?? "",
    soldCount: p.soldCount,
    ratingAvg: Number(p.ratingAvg),
    reviewsCount: p.reviewsCount,
  };
}
