import { Suspense } from "react";
import { Sidebar } from "@/components/admin/sidebar";
import { Topbar } from "@/components/admin/topbar";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";

// every admin page is per-request (auth + live data)
export const instant = false;

async function Shell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [orders, reviews, messages] = await Promise.all([
    db.order.count({ where: { status: "pending" } }),
    db.productReview.count({ where: { status: "pending" } }),
    db.contactMessage.count({ where: { isRead: false } }),
  ]);
  const badges = { orders, reviews, messages };

  return (
    <>
      <Sidebar badges={badges} />
      <div className="lg:ps-64">
        <Topbar admin={admin} badges={badges} />
        <main className="mx-auto w-full max-w-[90rem] px-4 pb-16 pt-6 md:px-8 md:pt-8">{children}</main>
      </div>
    </>
  );
}

function ShellSkeleton() {
  return (
    <>
      <div className="fixed inset-y-0 start-0 hidden w-64 bg-ink lg:block" />
      <div className="lg:ps-64">
        <div className="h-16 border-b border-border/70" />
        <div className="mx-auto max-w-[90rem] px-4 pt-8 md:px-8">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-ink/[0.06]" />
          <div className="mt-6 h-96 animate-pulse rounded-2xl bg-white/70" />
        </div>
      </div>
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admins">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
