import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { TestimonialsManager } from "./manager";

export const metadata: Metadata = { title: "نظرات مشتریان" };
// per-request admin page (session + live data)
export const instant = false;

export default async function TestimonialsPage() {
  await requireAdmin();
  const rows = await db.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <TestimonialsManager
      rows={rows.map((r) => ({
        id: Number(r.id),
        name: r.name,
        city: r.city ?? "",
        rating: r.rating,
        text: r.text,
        productName: r.productName ?? "",
        tone: r.tone,
        sortOrder: r.sortOrder,
        isActive: r.isActive,
      }))}
    />
  );
}
