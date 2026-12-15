import "server-only";
import { toTehranInput } from "@/lib/format";
import { db } from "@/lib/server/db";
import { mediaRefSelect, toMediaRef } from "@/lib/server/media";
import type { PostFormData } from "./post-form";

export async function loadPostCategories() {
  const rows = await db.postCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } });
  return rows.map((c) => ({ id: Number(c.id), name: c.name }));
}

export const emptyPost: PostFormData = {
  id: null,
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  postCategoryId: null,
  cover: null,
  status: "draft",
  publishedAt: "",
  metaTitle: "",
  metaDescription: "",
  author: null,
  viewsCount: 0,
};

export async function loadPost(id: bigint): Promise<PostFormData | null> {
  const p = await db.post.findUnique({ where: { id }, include: { cover: { select: mediaRefSelect }, author: { select: { name: true } } } });
  if (!p) return null;
  return {
    id: Number(p.id),
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt ?? "",
    content: p.content ?? "",
    postCategoryId: p.postCategoryId ? Number(p.postCategoryId) : null,
    cover: p.cover ? toMediaRef(p.cover) : null,
    status: p.status,
    publishedAt: toTehranInput(p.publishedAt),
    metaTitle: p.metaTitle ?? "",
    metaDescription: p.metaDescription ?? "",
    author: p.author?.name ?? null,
    viewsCount: p.viewsCount,
  };
}
