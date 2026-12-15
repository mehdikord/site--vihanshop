import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { param, searchText, type SearchParams } from "@/lib/server/list-params";
import { mediaRefSelect, toMediaRef } from "@/lib/server/media";
import { CategoriesManager, type CategoryRow } from "./manager";

export const metadata: Metadata = { title: "دسته‌بندی‌ها" };
// per-request admin page (session + live data)
export const instant = false;

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = searchText(params);
  const status = param(params, "status");

  const rows = await db.category.findMany({
    where: {
      ...(q && { OR: [{ name: { contains: q } }, { slug: { contains: q } }] }),
      ...(status === "active" && { isActive: true }),
      ...(status === "inactive" && { isActive: false }),
    },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { image: { select: mediaRefSelect }, parent: { select: { name: true } }, _count: { select: { products: true } } },
  });
  const all = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true } });

  const data: CategoryRow[] = rows.map((c) => ({
    id: Number(c.id),
    name: c.name,
    slug: c.slug,
    tagline: c.tagline ?? "",
    tone: c.tone,
    image: c.image ? toMediaRef(c.image) : null,
    parentId: c.parentId ? Number(c.parentId) : null,
    parentName: c.parent?.name ?? null,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    metaTitle: c.metaTitle ?? "",
    metaDescription: c.metaDescription ?? "",
    productsCount: c._count.products,
  }));

  return <CategoriesManager rows={data} parents={all.map((c) => ({ id: Number(c.id), name: c.name }))} />;
}
