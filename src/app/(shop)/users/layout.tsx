import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberCard, MemberStrip } from "@/components/account/member-card";
import { PillNav, SideNav } from "@/components/account/nav";
import { ContentSkeleton } from "@/components/account/skeleton";
import { getNavCounts } from "@/lib/server/account";
import { requireUser } from "@/lib/server/user-auth";

// the account area is per-user and per-request
export const instant = false;

export const metadata: Metadata = {
  title: { default: "حساب کاربری", template: "%s | حساب کاربری ویهان شاپ" },
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: LayoutProps<"/users">) {
  return (
    <div className="container-x pb-16 pt-4 md:pt-8">
      <Suspense fallback={<ShellSkeleton />}>
        <Shell>{children}</Shell>
      </Suspense>
    </div>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { counts, memberSince } = await getNavCounts(user.id);
  const member = { ...user, memberSince };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:gap-8 xl:gap-10">
      <aside className="hidden space-y-4 lg:sticky lg:top-[5.75rem] lg:block" data-print-hide>
        <MemberCard member={member} />
        <SideNav counts={counts} />
      </aside>

      <div className="min-w-0" data-print-full>
        <div className="space-y-1 lg:hidden" data-print-hide>
          <MemberStrip member={member} />
          <PillNav counts={counts} />
        </div>
        <div className="mt-3 lg:mt-0">{children}</div>
      </div>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:gap-8 xl:gap-10" aria-busy="true">
      <span className="sr-only">در حال بارگذاری حساب کاربری…</span>
      <div className="hidden space-y-4 lg:block">
        <div className="h-[13.5rem] animate-pulse rounded-[1.75rem] bg-ink/90" />
        <div className="h-[25rem] animate-pulse rounded-[1.75rem] bg-milk" />
      </div>
      <div>
        <div className="h-[4.75rem] animate-pulse rounded-[1.5rem] bg-ink/90 lg:hidden" />
        <div className="mt-3 flex gap-1.5 overflow-hidden lg:hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-milk" />
          ))}
        </div>
        <ContentSkeleton />
      </div>
    </div>
  );
}
