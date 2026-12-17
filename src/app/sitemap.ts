import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { db, dbOrEmpty } from "@/lib/server/db";
import { nonSampleProduct } from "@/lib/sample-product";
import { env } from "@/lib/server/env";

async function entries() {
  "use cache";
  cacheTag(TAGS.catalog, TAGS.blog);
  cacheLife("hours");
  const now = new Date();
  const [products, posts] = await Promise.all([
    dbOrEmpty(() => db.product.findMany({ where: { ...nonSampleProduct, status: "published", category: { isActive: true } }, orderBy: { id: "desc" }, take: 5000, select: { slug: true, updatedAt: true } }), []),
    dbOrEmpty(() => db.post.findMany({ where: { status: "published", publishedAt: { lte: now } }, orderBy: { publishedAt: "desc" }, take: 5000, select: { slug: true, updatedAt: true } }), []),
  ]);
  return {
    products: products.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt.toISOString() })),
    posts: posts.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt.toISOString() })),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  const { products, posts } = await entries();
  const url = (path: string) => `${base}${path.split("/").map(encodeURIComponent).join("/")}`;
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/blog`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.4 },
    ...products.map((p) => ({ url: url(`/products/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: url(`/blog/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
