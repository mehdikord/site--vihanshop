import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, BookOpenText, Feather } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { getPostCategories, getPosts } from "@/lib/server/blog";
import { getSiteInfo } from "@/lib/server/settings";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteInfo();
  return {
    title: "مجله",
    description: `ایده‌های چیدمان، راهنمای خرید و نکات نگهداری ظروف و لوازم دکوراتیو در مجله‌ی ${site.name}.`,
    alternates: { canonical: "/blog" },
  };
}

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return (
    <Suspense fallback={<BlogSkeleton />}>
      <BlogLoader searchParams={searchParams} />
    </Suspense>
  );
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function BlogLoader({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, categories, site] = await Promise.all([searchParams, getPostCategories(), getSiteInfo()]);
  const requested = first(params.category);
  const category = categories.find((c) => c.slug === requested) ?? null;
  const page = Math.min(Math.max(Number.parseInt(first(params.page), 10) || 1, 1), 500);
  const { items, total, page: current, pageCount } = await getPosts({ page, category: category?.slug ?? "" });

  const featured = current === 1 && !category ? items[0] : null;
  const rest = featured ? items.slice(1) : items;
  const href = (p: number) => {
    const qs = new URLSearchParams();
    if (category) qs.set("category", category.slug);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `/blog?${s}` : "/blog";
  };

  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <span className="pointer-events-none absolute -end-24 -top-28 size-96 rounded-full bg-coral-soft blur-3xl" />
        <span className="pointer-events-none absolute -start-32 top-32 size-80 rounded-full bg-sand blur-3xl" />
        <div className="container-x relative pb-10 pt-10 md:pb-14 md:pt-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral">
            <Feather className="size-3.5" /> مجله {site.name}
          </span>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] leading-[1.15] text-ink">
            {category ? category.name : (
              <>
                قصه‌های <span className="text-coral">خانه</span>، از نزدیک
              </>
            )}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-8 text-muted-foreground md:text-lg md:leading-9">
            {category?.description || "ایده‌های چیدمان، راهنمای انتخاب و نگهداری ظروف و لوازم دکوراتیو؛ نوشته‌هایی برای خانه‌ای که حالش خوب است."}
          </p>

          {categories.length > 0 && (
            <nav aria-label="دسته‌بندی مطالب" className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
              <Link
                href="/blog"
                aria-current={!category ? "page" : undefined}
                className={cn(
                  "flex h-10 shrink-0 items-center rounded-full border-2 px-4 text-sm font-bold transition",
                  !category ? "border-ink bg-ink text-white" : "border-ink/10 bg-milk text-ink hover:border-ink",
                )}
              >
                همه مطالب
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/blog?category=${encodeURIComponent(c.slug)}`}
                  aria-current={category?.slug === c.slug ? "page" : undefined}
                  className={cn(
                    "flex h-10 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-bold transition",
                    category?.slug === c.slug ? "border-coral bg-coral text-white" : "border-ink/10 bg-milk text-ink hover:border-coral hover:text-coral",
                  )}
                >
                  {c.name}
                  <span className="text-xs opacity-60">{toFa(c.count)}</span>
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="container-x pb-24">
        {total === 0 ? (
          <div className="flex flex-col items-center rounded-[2rem] border-2 border-dashed border-border bg-milk px-6 py-20 text-center">
            <span className="grid size-24 place-items-center rounded-full bg-coral-soft">
              <BookOpenText className="size-11 text-coral" strokeWidth={1.5} />
            </span>
            <h2 className="mt-6 text-xl font-black text-ink">به‌زودی مطالب تازه منتشر می‌شود</h2>
            <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">تا آن موقع، سری به محصولات تازه‌ی فروشگاه بزنید.</p>
            <Link href="/products" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-coral px-7 text-sm font-bold text-white hover:bg-ink">
              مشاهده محصولات <ArrowLeft className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            {featured && <PostCard post={featured} featured priority />}
            {rest.length > 0 && (
              <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3 md:gap-6", featured && "mt-6")}>
                {rest.map((p, i) => (
                  <PostCard key={p.id} post={p} priority={!featured && i < 3} />
                ))}
              </div>
            )}

            {pageCount > 1 && (
              <nav className="mt-14 flex flex-wrap items-center justify-center gap-2" aria-label="صفحه‌بندی">
                {current > 1 ? (
                  <Link href={href(current - 1)} className="flex h-12 items-center gap-1.5 rounded-full border-2 border-ink/10 bg-milk px-4 text-sm font-bold text-ink hover:border-ink">
                    <ArrowRight className="size-4" /> قبلی
                  </Link>
                ) : null}
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={href(p)}
                    aria-current={p === current ? "page" : undefined}
                    className={cn(
                      "grid size-12 place-items-center rounded-full text-sm font-extrabold transition",
                      p === current ? "bg-coral text-white shadow-lg shadow-coral/30" : "bg-milk text-ink hover:bg-ink hover:text-white",
                    )}
                  >
                    {toFa(p)}
                  </Link>
                ))}
                {current < pageCount ? (
                  <Link href={href(current + 1)} className="flex h-12 items-center gap-1.5 rounded-full border-2 border-ink/10 bg-milk px-4 text-sm font-bold text-ink hover:border-ink">
                    بعدی <ArrowLeft className="size-4" />
                  </Link>
                ) : null}
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}

function BlogSkeleton() {
  return (
    <div className="container-x py-12">
      <div className="h-6 w-32 animate-pulse rounded-full bg-muted" />
      <div className="mt-5 h-16 w-2/3 animate-pulse rounded-3xl bg-muted" />
      <div className="mt-12 h-80 animate-pulse rounded-[2rem] bg-muted" />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-[2rem] bg-muted" />
        ))}
      </div>
    </div>
  );
}
