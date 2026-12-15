import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { getSettings } from "@/lib/server/settings";
import { ShippingManager } from "./manager";

export const metadata: Metadata = { title: "روش‌های ارسال" };
// per-request admin page (session + live data)
export const instant = false;

export default async function ShippingPage() {
  await requireAdmin();
  const [rows, settings] = await Promise.all([
    db.shippingMethod.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { _count: { select: { orders: true } } } }),
    getSettings(),
  ]);
  return (
    <ShippingManager
      freeThreshold={settings.shop.freeShippingThreshold}
      rows={rows.map((r) => ({
        id: Number(r.id),
        code: r.code,
        title: r.title,
        description: r.description ?? "",
        price: r.price,
        eta: r.eta ?? "",
        sortOrder: r.sortOrder,
        isActive: r.isActive,
        ordersCount: r._count.orders,
      }))}
    />
  );
}
