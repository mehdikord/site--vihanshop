import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ExternalLink, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteButton, FilterSelect, SearchBox, TabFilter } from "@/components/admin/controls";
import { Pagination } from "@/components/admin/pagination";
import { Badge, Card, EmptyState, LinkButton, PageHeader, Table, Td, Th, Thumb, Tr } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { faDateTime, faRelative, toFa } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { idParam, oneOf, pageOf, param, searchText, type SearchParams } from "@/lib/server/list-params";
import { deletePostAction } from "./actions";

export const metadata: Metadata = { title: "مقالات" };
// per-request admin page (session + live data)
export const instant = false;

const PER_PAGE = 20;

export default async function PostsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  await connection();
  const params = await searchParams;
  const q = searchText(params);
  const page = pageOf(params);
  const status = oneOf(param(params, "status"), ["published", "draft", "scheduled"] as const);
  const category = idParam(param(params, "category"));
  const now = new Date();

  const where: Prisma.PostWhereInput = {
    ...(q && { OR: [{ title: { contains: q } }, { slug: { contains: q } }] }),
    ...(status === "draft" && { status: "draft" }),
    ...(status === "published" && { status: "published", publishedAt: { lte: now } }),
    ...(status === "scheduled" && { status: "published", publishedAt: { gt: now } }),
    ...(category && { postCategoryId: category }),
  };

  const [rows, total, published, drafts, scheduled, categories] = await Promise.all([
    db.post.findMany({
      where,
      orderBy: [{ id: "desc" }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
        viewsCount: true,
        cover: { select: { path: true } },
        category: { select: { name: true } },
        author: { select: { name: true } },
      },
    }),
    db.post.count({ where }),
    db.post.count({ where: { status: "published", publishedAt: { lte: now } } }),
    db.post.count({ where: { status: "draft" } }),
    db.post.count({ where: { status: "published", publishedAt: { gt: now } } }),
    db.postCategory.findMany({ orderBy: [{ sortOrder: "asc" }], select: { id: true, name: true } }),
  ]);

  return (
    <>
      <PageHeader
        tour="posts"
        title="نوشته‌های وبلاگ"
        description="نوشتن، زمان‌بندی و انتشار مقاله‌های وبلاگ فروشگاه."
        actions={
          <LinkButton tour="new-post" href="/admins/posts/new">
            <Plus /> مقاله جدید
          </LinkButton>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 p-4">
          <TabFilter
            tour="posts-status"
            param="status"
            options={[
              { value: "", label: "همه", count: published + drafts + scheduled },
              { value: "published", label: "منتشرشده", count: published },
              { value: "scheduled", label: "زمان‌بندی‌شده", count: scheduled },
              { value: "draft", label: "پیش‌نویس", count: drafts },
            ]}
          />
          <span className="flex-1" />
          <FilterSelect tour="posts-category" param="category" label="دسته‌بندی" allLabel="همه دسته‌ها" options={categories.map((c) => ({ value: String(c.id), label: c.name }))} />
          <SearchBox tour="posts-search" placeholder="عنوان یا نامک…" />
        </div>

        {rows.length === 0 ? (
          <EmptyState tour="posts-list"
            icon={Newspaper}
            title="مقاله‌ای پیدا نشد"
            description={q || status || category ? "فیلترها را تغییر دهید." : "اولین مقاله‌ی وبلاگ را بنویسید."}
            action={
              <LinkButton href="/admins/posts/new">
                <Plus /> مقاله جدید
              </LinkButton>
            }
          />
        ) : (
          <Table className="min-w-[48rem]">
            <thead data-tour="posts-list">
              <tr>
                <Th>مقاله</Th>
                <Th>دسته‌بندی</Th>
                <Th>وضعیت</Th>
                <Th className="text-center">بازدید</Th>
                <Th>آخرین ویرایش</Th>
                <Th className="w-28" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => {
                const isScheduled = p.status === "published" && !!p.publishedAt && p.publishedAt > now;
                const live = p.status === "published" && !isScheduled;
                return (
                  <Tr tour={i === 0 ? "post-row" : undefined} key={String(p.id)}>
                    <Td tour={i === 0 ? "post-name" : undefined}>
                      <div className="flex items-center gap-3">
                        <Thumb src={mediaUrl(p.cover?.path)} className="aspect-[16/10] h-10 w-16" sizes="64px" />
                        <div className="min-w-0 max-w-80">
                          <Link href={`/admins/posts/${p.id}`} className="line-clamp-1 font-extrabold text-ink hover:text-coral">
                            {p.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">{p.author?.name ?? "—"}</p>
                        </div>
                      </div>
                    </Td>
                    <Td className="text-muted-foreground">{p.category?.name ?? "—"}</Td>
                    <Td tour={i === 0 ? "post-status" : undefined}>
                      {isScheduled ? (
                        <span className="flex flex-col items-start gap-1">
                          <Badge tone="info" dot>
                            زمان‌بندی‌شده
                          </Badge>
                          <span className="text-[0.7rem] text-muted-foreground">{faDateTime(p.publishedAt!)}</span>
                        </span>
                      ) : (
                        <Badge tone={live ? "success" : "neutral"} dot>
                          {live ? "منتشرشده" : "پیش‌نویس"}
                        </Badge>
                      )}
                    </Td>
                    <Td tour={i === 0 ? "post-views" : undefined} className="text-center text-muted-foreground">{toFa(p.viewsCount)}</Td>
                    <Td className="whitespace-nowrap text-xs text-muted-foreground">{faRelative(p.updatedAt, now.getTime())}</Td>
                    <Td tour={i === 0 ? "post-actions" : undefined}>
                      <div className="flex items-center justify-end gap-1">
                        <LinkButton href={`/admins/posts/${p.id}`} variant="ghost" size="icon-sm" aria-label={`ویرایش ${p.title}`}>
                          <Pencil />
                        </LinkButton>
                        {live && (
                          <a
                            href={`/blog/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="مشاهده در سایت"
                            title="مشاهده در سایت"
                            className="grid size-8 place-items-center rounded-lg text-ink/60 hover:bg-ink/5 hover:text-ink"
                          >
                            <ExternalLink className="size-4" />
                          </a>
                        )}
                        <DeleteButton
                          action={deletePostAction.bind(null, Number(p.id), undefined)}
                          title={`حذف «${p.title}»؟`}
                          className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          <span className="sr-only">حذف {p.title}</span>
                        </DeleteButton>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
        <Pagination tour="pagination" basePath="/admins/posts" params={params} page={page} perPage={PER_PAGE} total={total} />
      </Card>
    </>
  );
}
