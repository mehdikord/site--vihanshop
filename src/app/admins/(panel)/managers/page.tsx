import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { ManagersManager } from "./manager";

export const metadata: Metadata = { title: "مدیران" };
// per-request admin page (session + live data)
export const instant = false;

export default async function ManagersPage() {
  const me = await requireAdmin();
  const now = new Date();
  const rows = await db.admin.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      phone: true,
      isActive: true,
      lastLoginAt: true,
      lastLoginIp: true,
      createdAt: true,
      _count: { select: { sessions: { where: { expiresAt: { gt: now } } }, posts: true } },
    },
  });
  return (
    <ManagersManager
      meId={me.id}
      rows={rows.map((r) => ({
        id: Number(r.id),
        name: r.name,
        phone: r.phone,
        isActive: r.isActive,
        lastLoginAt: r.lastLoginAt?.toISOString() ?? null,
        lastLoginIp: r.lastLoginIp ?? "",
        createdAt: r.createdAt.toISOString(),
        sessions: r._count.sessions,
        posts: r._count.posts,
      }))}
    />
  );
}
