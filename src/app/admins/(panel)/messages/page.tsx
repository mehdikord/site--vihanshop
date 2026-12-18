import type { Metadata } from "next";
import { SearchBox, TabFilter } from "@/components/admin/controls";
import { Pagination } from "@/components/admin/pagination";
import { Card, PageHeader } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { oneOf, pageOf, param, searchText, type SearchParams } from "@/lib/server/list-params";
import { MessagesList } from "./messages-list";

export const metadata: Metadata = { title: "پیام‌های تماس" };
// per-request admin page (session + live data)
export const instant = false;

const PER_PAGE = 25;

export default async function MessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = searchText(params);
  const page = pageOf(params);
  const status = oneOf(param(params, "status"), ["unread", "read"] as const);

  const where: Prisma.ContactMessageWhereInput = {
    ...(q && { OR: [{ name: { contains: q } }, { phone: { contains: q } }, { message: { contains: q } }] }),
    ...(status && { isRead: status === "read" }),
  };
  const [rows, total, unread, all] = await Promise.all([
    db.contactMessage.findMany({ where, orderBy: { id: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    db.contactMessage.count({ where }),
    db.contactMessage.count({ where: { isRead: false } }),
    db.contactMessage.count(),
  ]);

  return (
    <>
      <PageHeader tour="messages" title="پیام‌های تماس" description="پیام‌هایی که از فرم «تماس با ما» ارسال شده‌اند." />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-4">
          <TabFilter
            tour="messages-filter"
            param="status"
            options={[
              { value: "", label: "همه", count: all },
              { value: "unread", label: "خوانده‌نشده", count: unread },
              { value: "read", label: "خوانده‌شده", count: all - unread },
            ]}
          />
          <SearchBox tour="messages-search" placeholder="نام، شماره یا متن پیام…" />
        </div>
        <MessagesList
          rows={rows.map((r) => ({
            id: Number(r.id),
            name: r.name,
            phone: r.phone,
            topic: r.topic,
            message: r.message,
            isRead: r.isRead,
            ip: r.ipAddress ?? "",
            createdAt: r.createdAt.toISOString(),
          }))}
        />
        <Pagination tour="pagination" basePath="/admins/messages" params={params} page={page} perPage={PER_PAGE} total={total} />
      </Card>
    </>
  );
}
