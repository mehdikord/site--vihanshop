import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { param, searchText, type SearchParams } from "@/lib/server/list-params";
import { mediaRefSelect, toMediaRef } from "@/lib/server/media";
import { CategoriesManager, type CategoryRow } from "./manager";
import { categoryTree } from "./tree";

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
  // Build the hierarchy before filtering so a matching child keeps its actual depth.
  const all = q || status
    ? await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true, parentId: true } })
    : rows;
  const parents = categoryTree(all.map((c) => ({ id: Number(c.id), name: c.name, parentId: c.parentId === null ? null : Number(c.parentId) })));
  const matches = new Map(rows.map((c) => [Number(c.id), c]));
  const data: CategoryRow[] = [];
  for (const option of parents) {
    const c = matches.get(option.id);
    if (!c) continue;
    data.push({
      ...option,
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
    });
  }

  return <CategoriesManager rows={data} parents={parents} />;
}
