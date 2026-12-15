import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { PostCategoriesManager } from "./manager";

export const metadata: Metadata = { title: "دسته‌های وبلاگ" };
// per-request admin page (session + live data)
export const instant = false;

export default async function PostCategoriesPage() {
  await requireAdmin();
  const rows = await db.postCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { _count: { select: { posts: true } } } });
  return (
    <PostCategoriesManager
      rows={rows.map((r) => ({
        id: Number(r.id),
        name: r.name,
        slug: r.slug,
        description: r.description ?? "",
        sortOrder: r.sortOrder,
        postsCount: r._count.posts,
      }))}
    />
  );
}
