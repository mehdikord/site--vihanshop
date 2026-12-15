import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { AttributesManager } from "./manager";

export const metadata: Metadata = { title: "رنگ و جنس" };
// per-request admin page (session + live data)
export const instant = false;

export default async function AttributesPage() {
  await requireAdmin();
  const [colors, materials] = await Promise.all([
    db.color.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { _count: { select: { products: true } } } }),
    db.material.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { _count: { select: { products: true } } } }),
  ]);
  return (
    <AttributesManager
      colors={colors.map((c) => ({ id: Number(c.id), name: c.name, hex: c.hex, sortOrder: c.sortOrder, productsCount: c._count.products }))}
      materials={materials.map((m) => ({ id: Number(m.id), name: m.name, sortOrder: m.sortOrder, productsCount: m._count.products }))}
    />
  );
}
