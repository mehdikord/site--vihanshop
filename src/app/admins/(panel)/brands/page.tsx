import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { searchText, type SearchParams } from "@/lib/server/list-params";
import { mediaRefSelect, toMediaRef } from "@/lib/server/media";
import { BrandsManager } from "./manager";

export const metadata: Metadata = { title: "برندها" };
// per-request admin page (session + live data)
export const instant = false;

export default async function BrandsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const q = searchText(await searchParams);
  const rows = await db.brand.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { slug: { contains: q } }] } : undefined,
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { logo: { select: mediaRefSelect }, _count: { select: { products: true } } },
  });
  return (
    <BrandsManager
      rows={rows.map((b) => ({
        id: Number(b.id),
        name: b.name,
        slug: b.slug,
        description: b.description ?? "",
        logo: b.logo ? toMediaRef(b.logo) : null,
        sortOrder: b.sortOrder,
        isActive: b.isActive,
        productsCount: b._count.products,
      }))}
    />
  );
}
