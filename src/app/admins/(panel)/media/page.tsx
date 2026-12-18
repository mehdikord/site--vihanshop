import type { Metadata } from "next";
import { MediaBrowser } from "@/components/admin/media/media-browser";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { idParam, param, type SearchParams } from "@/lib/server/list-params";
import { browseMedia } from "@/lib/server/media";

export const metadata: Metadata = { title: "رسانه" };
// per-request admin page (session + live data)
export const instant = false;

export default async function MediaPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const folder = idParam(param(params, "folder"));
  const initial = await browseMedia({ folderId: folder ? Number(folder) : null });

  return (
    <>
      <PageHeader
        tour="media"
        title="رسانه"
        description="همه‌ی تصاویر، ویدیوها و فایل‌های فروشگاه؛ پوشه بسازید، آپلود کنید و اطلاعات هر فایل را مدیریت کنید."
      />
      <div className="rounded-2xl border border-border/80 bg-white/70 p-3 md:p-4">
        <MediaBrowser mode="manage" initial={initial} className="min-h-[70svh]" />
      </div>
    </>
  );
}
