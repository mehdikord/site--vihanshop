import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { TAGS } from "@/lib/cache-tags";
import { mediaUrl } from "@/lib/media";
import { db, dbOrEmpty } from "./db";
import { sanitizeRichText, stripHtml } from "./html";

export type PostCard = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  coverAlt: string;
  category: { name: string; slug: string } | null;
  publishedAt: string;
  readingMinutes: number;
};

export type PostDetail = PostCard & {
  /** sanitized HTML */
  content: string;
  author: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

export const BLOG_PAGE_SIZE = 9;

/** published = status published and the publish date has passed */
const live = (): Prisma.PostWhereInput => ({ status: "published", publishedAt: { lte: new Date() } });

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  content: true,
  publishedAt: true,
  createdAt: true,
  cover: { select: { path: true, alt: true } },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.PostSelect;

type CardRow = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

function toCard(row: CardRow): PostCard {
  const text = stripHtml(row.content);
  const words = text ? text.split(" ").length : 0;
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || (text.length > 180 ? `${text.slice(0, 180).trim()}…` : text),
    cover: mediaUrl(row.cover?.path),
    coverAlt: row.cover?.alt || row.title,
    category: row.category,
    publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    readingMinutes: Math.max(1, Math.round(words / 200)),
  };
}

export async function getPostCategories() {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");

  const rows = await (async () => {
    try {
      return await db.postCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { name: true, slug: true, description: true, _count: { select: { posts: { where: live() } } } },
      });
    } catch {
      // DB unavailable at build time — return empty categories.
      return [];
    }
  })();

  return rows.filter((c) => c._count.posts > 0).map((c) => ({ name: c.name, slug: c.slug, description: c.description ?? "", count: c._count.posts }));
}

export async function getPosts({ page = 1, category = "" }: { page?: number; category?: string }) {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");

  const where: Prisma.PostWhereInput = { ...live(), ...(category && { category: { slug: category } }) };

  let total = 0;
  let rows: CardRow[] = [];
  try {
    total = await db.post.count({ where });
    rows = await db.post.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * BLOG_PAGE_SIZE,
      take: BLOG_PAGE_SIZE,
      select: cardSelect,
    });
  } catch {
    // DB unavailable at build time — return empty page.
  }
  const pageCount = Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  return { items: rows.map(toCard), total, page: current, pageCount };
}

export async function getPostSlugs(limit = 200): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");
  const rows = await dbOrEmpty(() => db.post.findMany({ where: live(), orderBy: { publishedAt: "desc" }, take: limit, select: { slug: true } }), []);
  return rows.map((r) => r.slug);
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");

  if (!slug || slug.length > 220) return null;
  const row = await dbOrEmpty(() => db.post.findFirst({
    where: { ...live(), slug },
    select: { ...cardSelect, metaTitle: true, metaDescription: true, author: { select: { name: true } } },
  }), null);
  if (!row) return null;
  return {
    ...toCard(row),
    content: sanitizeRichText(row.content),
    author: row.author?.name ?? null,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
  };
}

export async function getRelatedPosts(post: Pick<PostCard, "id" | "category">, limit = 3): Promise<PostCard[]> {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");

  const rows = await dbOrEmpty(() => db.post.findMany({
    where: { ...live(), id: { not: BigInt(post.id) } },
    // same category first, then the newest
    orderBy: [{ publishedAt: "desc" }],
    take: 12,
    select: cardSelect,
  }), []);
  const cards = rows.map(toCard);
  const same = cards.filter((c) => post.category && c.category?.slug === post.category.slug);
  const rest = cards.filter((c) => !same.includes(c));
  return [...same, ...rest].slice(0, limit);
}
