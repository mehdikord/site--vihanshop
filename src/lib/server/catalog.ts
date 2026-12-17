import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { TAGS } from "@/lib/cache-tags";
import { faDate } from "@/lib/format";
import { isSampleSku, nonSampleProduct, SAMPLE_SKU_PREFIX } from "@/lib/sample-product";
import { mediaUrl, productImageUrl } from "@/lib/media";
import type { CategoryItem, CartProduct, Product, ProductSummary, Review, ShippingOption, Testimonial } from "@/lib/types";
import { db, dbOrEmpty } from "./db";
import { sanitizeRichText } from "./html";

/* ------------------------------------------------------------------ */
/* Mapping                                                             */
/* ------------------------------------------------------------------ */

const summarySelect = {
  id: true,
  sku: true,
  slug: true,
  name: true,
  price: true,
  discountPercent: true,
  finalPrice: true,
  stock: true,
  soldCount: true,
  ratingAvg: true,
  reviewsCount: true,
  isNew: true,
  isBestseller: true,
  isDeal: true,
  dealEndsAt: true,
  shortDescription: true,
  createdAt: true,
  category: { select: { slug: true, name: true } },
  color: { select: { name: true, hex: true } },
  material: { select: { name: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 2, select: { media: { select: { path: true } } } },
} satisfies Prisma.ProductSelect;

type SummaryRow = Prisma.ProductGetPayload<{ select: typeof summarySelect }>;

/** a deal is only a deal while its end date is in the future */
const dealActive = (row: { isDeal: boolean; dealEndsAt: Date | null }, now = Date.now()) => row.isDeal && (!row.dealEndsAt || row.dealEndsAt.getTime() > now);

function toSummary(row: SummaryRow): ProductSummary {
  const deal = dealActive(row);
  const isSample = isSampleSku(row.sku);
  return {
    id: Number(row.id),
    isSample,
    slug: row.slug,
    name: row.name,
    category: row.category.slug,
    categoryName: row.category.name,
    price: row.price,
    // an expired deal no longer shows its discount badge as a "deal", but the discount itself stays
    discount: row.discountPercent,
    finalPrice: row.finalPrice,
    images: row.images.map((i) => productImageUrl(i.media.path)),
    material: row.material?.name ?? "",
    color: row.color ? { name: row.color.name, hex: row.color.hex } : null,
    short: row.shortDescription ?? "",
    rating: Number(row.ratingAvg),
    reviewCount: row.reviewsCount,
    sold: row.soldCount,
    stock: isSample ? 0 : row.stock,
    isNew: row.isNew,
    isBestseller: row.isBestseller,
    isDeal: deal,
    dealEndsAt: deal && row.dealEndsAt ? row.dealEndsAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

const published = { status: "published", finalPrice: { gt: 0 }, category: { isActive: true } } satisfies Prisma.ProductWhereInput;

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export async function getCategories(): Promise<CategoryItem[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");

  const rows = await dbOrEmpty(() => db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true, parentId: true, slug: true, name: true, tagline: true, tone: true,
      image: { select: { path: true } },
      _count: { select: { products: { where: published } } },
    },
  }), []);

  const groups = new Map<bigint | null, typeof rows>();
  for (const row of rows) {
    const group = groups.get(row.parentId) ?? [];
    group.push(row);
    groups.set(row.parentId, group);
  }

  // Traverse from active roots only. A disabled parent hides its entire branch.
  return (groups.get(null) ?? []).map((root) => {
    const children: CategoryItem["children"] = [];
    function visit(parentId: bigint, depth: number): number {
      let count = 0;
      for (const row of groups.get(parentId) ?? []) {
        const child = { slug: row.slug, name: row.name, depth, productCount: row._count.products };
        children.push(child);
        child.productCount += visit(row.id, depth + 1);
        count += child.productCount;
      }
      return count;
    }
    return {
      id: Number(root.id),
      slug: root.slug,
      name: root.name,
      tagline: root.tagline ?? "",
      tone: root.tone,
      image: mediaUrl(root.image?.path),
      productCount: root._count.products + visit(root.id, 1),
      children,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Home page lists                                                     */
/* ------------------------------------------------------------------ */

export async function getBestsellers(limit = 10): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");
  const rows = await (async () => {
    try {
      return await db.product.findMany({ where: { ...published, isBestseller: true }, orderBy: [{ soldCount: "desc" }, { id: "desc" }], take: limit, select: summarySelect });
    } catch {
      // DB unavailable at build time — return empty list.
      return [];
    }
  })();
  return rows.map(toSummary);
}

export async function getNewArrivals(limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");
  const rows = await (async () => {
    try {
      return await db.product.findMany({ where: { ...published, isNew: true }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: limit, select: summarySelect });
    } catch {
      // DB unavailable at build time — return empty list.
      return [];
    }
  })();
  return rows.map(toSummary);
}

export async function getShelfProducts(slugs: string[], excludeIds: number[]): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");
  const rows = await dbOrEmpty(() => db.product.findMany({
    where: {
      ...published,
      category: { isActive: true, slug: { in: slugs } },
      id: { notIn: excludeIds.map(BigInt) },
    },
    orderBy: [{ stock: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    take: 4,
    select: summarySelect,
  }), []);
  return rows.map(toSummary);
}

export async function getDeals(limit = 4): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("minutes");
  const now = new Date();
  const rows = await (async () => {
    try {
      return await db.product.findMany({
        where: {
          ...published, isDeal: true, discountPercent: { gt: 0 },
          AND: [
            { OR: [{ stock: { gt: 0 } }, { sku: { startsWith: SAMPLE_SKU_PREFIX } }] },
            { OR: [{ dealEndsAt: null }, { dealEndsAt: { gt: now } }] },
          ],
        },
        orderBy: { discountPercent: "desc" },
        take: limit,
        select: summarySelect,
      });
    } catch {
      // DB unavailable at build time — return empty list.
      return [];
    }
  })();
  return rows.map(toSummary);
}

/* ------------------------------------------------------------------ */
/* Catalog (filters + pagination happen in the database)               */
/* ------------------------------------------------------------------ */

export const CATALOG_SORTS = ["newest", "popular", "bestselling", "cheapest", "expensive", "discount"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

export type CatalogFilters = {
  q: string;
  category: string[];
  material: string[];
  color: string[];
  min: number | null;
  max: number | null;
  stock: boolean;
  deal: boolean;
  sort: CatalogSort;
  page: number;
};

export const CATALOG_PAGE_SIZE = 12;

const orderBy: Record<CatalogSort, Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  popular: [{ ratingAvg: "desc" }, { reviewsCount: "desc" }],
  bestselling: [{ soldCount: "desc" }, { id: "desc" }],
  cheapest: [{ finalPrice: "asc" }, { id: "desc" }],
  expensive: [{ finalPrice: "desc" }, { id: "desc" }],
  discount: [{ discountPercent: "desc" }, { id: "desc" }],
};

export async function getCatalog(filters: CatalogFilters) {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");

  const and: Prisma.ProductWhereInput[] = [published];
  if (filters.q) {
    and.push({
      OR: [{ name: { contains: filters.q } }, { shortDescription: { contains: filters.q } }, { category: { name: { contains: filters.q } } }, { material: { name: { contains: filters.q } } }],
    });
  }
  if (filters.category.length) {
    const slugs = new Set<string>();
    for (const root of await getCategories()) {
      let selectedDepth = filters.category.includes(root.slug) ? 0 : Infinity;
      if (selectedDepth === 0) slugs.add(root.slug);
      for (const child of root.children) {
        if (child.depth <= selectedDepth) selectedDepth = filters.category.includes(child.slug) ? child.depth : Infinity;
        if (selectedDepth !== Infinity) slugs.add(child.slug);
      }
    }
    and.push({ category: { slug: { in: [...slugs] } } });
  }
  if (filters.material.length) and.push({ material: { name: { in: filters.material } } });
  if (filters.color.length) and.push({ color: { name: { in: filters.color } } });
  if (filters.min !== null) and.push({ finalPrice: { gte: filters.min } });
  if (filters.max !== null) and.push({ finalPrice: { lte: filters.max } });
  if (filters.stock) and.push({ ...nonSampleProduct, stock: { gt: 0 } });
  if (filters.deal) and.push({ discountPercent: { gt: 0 } });
  const where: Prisma.ProductWhereInput = { AND: and };

  const result = await dbOrEmpty(async () => {
    const total = await db.product.count({ where });
    const pageCount = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
    const page = Math.min(filters.page, pageCount);
    const rows = await db.product.findMany({ where, orderBy: orderBy[filters.sort], skip: (page - 1) * CATALOG_PAGE_SIZE, take: CATALOG_PAGE_SIZE, select: summarySelect });
    return { total, page, pageCount, rows };
  }, { total: 0, page: 1, pageCount: 1, rows: [] as SummaryRow[] });
  const { total, page, pageCount, rows } = result;

  return { items: rows.map(toSummary), total, page, pageCount };
}

export type CatalogFacets = Awaited<ReturnType<typeof getCatalogFacets>>;

export async function getCatalogFacets() {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");

  const [categories, materials, colors, bounds] = await Promise.all([
    dbOrEmpty(() => getCategories(), []),
    dbOrEmpty(() => db.material.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, _count: { select: { products: { where: published } } } } }), []),
    dbOrEmpty(() => db.color.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, hex: true, _count: { select: { products: { where: published } } } } }), []),
    dbOrEmpty(() => db.product.aggregate({ where: published, _min: { finalPrice: true }, _max: { finalPrice: true } }), { _min: { finalPrice: null }, _max: { finalPrice: null } }),
  ]);

  const min = Math.floor((bounds._min.finalPrice ?? 0) / 100000) * 100000;
  const max = Math.max(min + 100000, Math.ceil((bounds._max.finalPrice ?? 0) / 100000) * 100000);

  return {
    categories: categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      count: c.productCount,
      children: c.children.map((s) => ({ slug: s.slug, name: s.name, count: s.productCount, depth: s.depth })),
    })),
    materials: materials.filter((m) => m._count.products > 0).map((m) => ({ name: m.name, count: m._count.products })),
    colors: colors.filter((c) => c._count.products > 0).map((c) => ({ name: c.name, hex: c.hex })),
    priceBounds: { min, max },
  };
}

/* ------------------------------------------------------------------ */
/* Product page                                                        */
/* ------------------------------------------------------------------ */

export async function getProductSlugs(limit = 200): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");
  const rows = await dbOrEmpty(() => db.product.findMany({ where: published, orderBy: { soldCount: "desc" }, take: limit, select: { slug: true } }), []);
  return rows.map((r) => r.slug);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");

  if (!slug || slug.length > 220) return null;
  const row = await dbOrEmpty(() => db.product.findFirst({
    where: { ...published, slug },
    select: {
      ...summarySelect,
      images: { orderBy: { sortOrder: "asc" }, select: { media: { select: { path: true } } } },
      description: true,
      features: true,
      specs: true,
      metaTitle: true,
      metaDescription: true,
      brand: { select: { name: true, slug: true, isActive: true } },
    },
  }), null);
  if (!row) return null;

  const features = Array.isArray(row.features) ? row.features.filter((f): f is string => typeof f === "string") : [];
  const specs = Array.isArray(row.specs)
    ? row.specs.filter((s): s is { label: string; value: string } => !!s && typeof s === "object" && "label" in s && "value" in s).map((s) => ({ label: String(s.label), value: String(s.value) }))
    : [];

  return {
    ...toSummary(row),
    // sanitized on write as well; sanitizing again here keeps old/imported rows safe
    description: sanitizeRichText(row.description),
    features,
    specs,
    brand: row.brand?.isActive ? { name: row.brand.name, slug: row.brand.slug } : null,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
  };
}

export async function getSimilar(product: Pick<Product, "id" | "category" | "material">, limit = 10): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(TAGS.catalog);
  cacheLife("hours");

  const same = await dbOrEmpty(() => db.product.findMany({
    where: { ...published, category: { slug: product.category, isActive: true }, id: { not: BigInt(product.id) } },
    orderBy: { soldCount: "desc" },
    take: limit,
    select: summarySelect,
  }), []);
  let rows = same;
  if (!rows.length && !product.material) {
    const group = (await getCategories()).find((c) => c.slug === product.category || c.children.some((s) => s.slug === product.category));
    if (group) {
      rows = await dbOrEmpty(() => db.product.findMany({
        where: { ...published, category: { isActive: true, slug: { in: [group.slug, ...group.children.map((s) => s.slug)] } }, id: { not: BigInt(product.id) } },
        orderBy: [{ soldCount: "desc" }, { id: "desc" }], take: limit, select: summarySelect,
      }), []);
    }
  }
  if (rows.length < limit && product.material) {
    const others = await dbOrEmpty(() => db.product.findMany({
      where: { ...published, material: { name: product.material }, category: { slug: { not: product.category }, isActive: true } },
      orderBy: { soldCount: "desc" },
      take: limit - rows.length,
      select: summarySelect,
    }), []);
    rows = [...rows, ...others];
  }
  return rows.map(toSummary);
}

export type ReviewSummary = { reviews: Review[]; distribution: { stars: number; count: number }[] };

export async function getProductReviews(productId: number): Promise<ReviewSummary> {
  "use cache";
  cacheTag(TAGS.reviews);
  cacheLife("hours");

  const where = { productId: BigInt(productId), status: "approved" } satisfies Prisma.ProductReviewWhereInput;
  const [rows, groups] = await Promise.all([
    dbOrEmpty(() => db.productReview.findMany({ where, orderBy: { createdAt: "desc" }, take: 30 }), []),
    dbOrEmpty(() => db.productReview.groupBy({ by: ["rating"], where, _count: { _all: true } }), []),
  ]);
  return {
    reviews: rows.map((r) => ({
      id: String(r.id),
      author: r.authorName,
      city: r.city ?? "",
      rating: r.rating,
      date: faDate(r.createdAt),
      title: r.title ?? "",
      body: r.body,
      verified: r.isVerifiedBuyer,
      reply: r.adminReply,
    })),
    distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: groups.find((g) => g.rating === stars)?._count._all ?? 0 })),
  };
}

/** Published products by id, in the order of `ids` (uncached: used by per-user pages). */
export async function getProductsByIds(ids: number[]): Promise<ProductSummary[]> {
  const clean = Array.from(new Set(ids.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 200);
  if (!clean.length) return [];
  const rows = await db.product.findMany({ where: { ...published, id: { in: clean.map(BigInt) } }, select: summarySelect });
  const byId = new Map(rows.map((row) => [Number(row.id), toSummary(row)]));
  return clean.map((id) => byId.get(id)).filter((p): p is ProductSummary => !!p);
}

/** Fresh snapshots for the cart (uncached lookups are small and must reflect real stock). */
export async function getCartProducts(ids: number[]): Promise<CartProduct[]> {
  const clean = Array.from(new Set(ids.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 50);
  if (!clean.length) return [];
  const rows = await db.product.findMany({ where: { ...published, ...nonSampleProduct, id: { in: clean.map(BigInt) } }, select: summarySelect });
  return rows.map((row) => {
    const p = toSummary(row);
    return { id: p.id, slug: p.slug, name: p.name, categoryName: p.categoryName, price: p.price, discount: p.discount, finalPrice: p.finalPrice, stock: p.stock, image: p.images[0] ?? "" };
  });
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag(TAGS.testimonials);
  cacheLife("days");
  const rows = await (async () => {
    try {
      return await db.testimonial.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    } catch {
      // DB unavailable at build time — return empty list.
      return [];
    }
  })();
  return rows.map((t) => ({ name: t.name, city: t.city ?? "", rating: t.rating, text: t.text, product: t.productName ?? "", tone: t.tone }));
}

export async function getShippingOptions(): Promise<ShippingOption[]> {
  "use cache";
  cacheTag(TAGS.shipping);
  cacheLife("days");
  const rows = await (async () => {
    try {
      return await db.shippingMethod.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    } catch {
      // DB unavailable at build time — return empty list.
      return [];
    }
  })();
  return rows.map((m) => ({ id: m.code, title: m.title, desc: m.description ?? "", price: m.price, eta: m.eta ?? "" }));
}
