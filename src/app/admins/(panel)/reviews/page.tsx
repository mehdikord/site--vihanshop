import type { Metadata } from "next";
import { SearchBox, TabFilter } from "@/components/admin/controls";
import { Pagination } from "@/components/admin/pagination";
import { Card, PageHeader } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { mediaUrl } from "@/lib/media";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { oneOf, pageOf, param, searchText, type SearchParams } from "@/lib/server/list-params";
import { ReviewsList } from "./reviews-list";

export const metadata: Metadata = { title: "نظرات" };
// per-request admin page (session + live data)
export const instant = false;

const PER_PAGE = 20;

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const status = oneOf(param(params, "status"), ["pending", "approved", "rejected"] as const);
  const q = searchText(params);
  const page = pageOf(params);
  const where: Prisma.ProductReviewWhereInput = {
    ...(status && { status }),
    ...(q && { OR: [{ body: { contains: q } }, { authorName: { contains: q } }, { product: { name: { contains: q } } }] }),
  };
  const [rows, total, groups] = await Promise.all([
    db.productReview.findMany({
      where,
      orderBy: [{ id: "desc" }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { product: { select: { id: true, name: true, slug: true, images: { orderBy: { sortOrder: "asc" }, take: 1, select: { media: { select: { path: true } } } } } } },
    }),
    db.productReview.count({ where }),
    db.productReview.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => groups.find((g) => g.status === s)?._count._all ?? 0;

  return (
    <>
      <PageHeader tour="reviews" title="نظرات محصولات" description="نظرهای ثبت‌شده‌ی مشتریان پس از تایید شما در صفحه‌ی محصول نمایش داده می‌شوند." />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-4">
          <TabFilter
            tour="reviews-filter"
            param="status"
            options={[
              { value: "", label: "همه", count: count("pending") + count("approved") + count("rejected") },
              { value: "pending", label: "در انتظار", count: count("pending") },
              { value: "approved", label: "تاییدشده", count: count("approved") },
              { value: "rejected", label: "ردشده", count: count("rejected") },
            ]}
          />
          <SearchBox tour="reviews-search" placeholder="متن نظر، نویسنده یا محصول…" />
        </div>
        <ReviewsList
          rows={rows.map((r) => ({
            id: Number(r.id),
            author: r.authorName,
            city: r.city ?? "",
            rating: r.rating,
            title: r.title ?? "",
            body: r.body,
            verified: r.isVerifiedBuyer,
            status: r.status,
            reply: r.adminReply ?? "",
            ip: r.ipAddress ?? "",
            createdAt: r.createdAt.toISOString(),
            product: { id: Number(r.product.id), name: r.product.name, slug: r.product.slug, image: mediaUrl(r.product.images[0]?.media.path) },
          }))}
        />
        <Pagination tour="pagination" basePath="/admins/reviews" params={params} page={page} perPage={PER_PAGE} total={total} />
      </Card>
    </>
  );
}
