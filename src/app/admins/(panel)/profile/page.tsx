import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { ProfileForms } from "./profile-forms";

export const metadata: Metadata = { title: "حساب من" };
// per-request admin page (session + live data)
export const instant = false;

export default async function ProfilePage() {
  const me = await requireAdmin();
  const sessions = await db.adminSession.findMany({
    where: { adminId: BigInt(me.id), expiresAt: { gt: new Date() } },
    orderBy: { lastActivityAt: "desc" },
    select: { id: true, ipAddress: true, userAgent: true, lastActivityAt: true, createdAt: true },
  });
  return (
    <>
      <PageHeader tour="profile" title="حساب من" description="اطلاعات حساب، رمز عبور و دستگاه‌هایی که با آن‌ها وارد شده‌اید." />
      <ProfileForms
        me={{ name: me.name, phone: me.phone }}
        sessions={sessions.map((s) => ({
          id: Number(s.id),
          current: Number(s.id) === me.sessionId,
          ip: s.ipAddress ?? "",
          userAgent: s.userAgent ?? "",
          lastActivityAt: s.lastActivityAt.toISOString(),
          createdAt: s.createdAt.toISOString(),
        }))}
      />
    </>
  );
}
