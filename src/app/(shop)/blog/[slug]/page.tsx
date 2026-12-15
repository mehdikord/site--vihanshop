import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ChevronLeft, Clock, PenLine } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import { ViewTracker } from "@/components/blog/view-tracker";
import { getPostBySlug, getPostSlugs, getRelatedPosts } from "@/lib/server/blog";
import { getSiteInfo } from "@/lib/server/settings";
import { faDate, toFa } from "@/lib/format";

export async function generateStaticParams() {
  try {
    const slugs = await getPostSlugs();
    return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
  } catch {
    // Database unreachable at build time — prerender nothing dynamically.
    // Unknown slugs will hit the notFound() path below at request time.
    return [{ slug: "_" }];
  }
}

const decode = (slug: string) => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return "";
  }
};

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(decode(slug));
  if (!post) return { title: "مطلب پیدا نشد" };
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title, description, publishedTime: post.publishedAt, images: post.cover ? [post.cover] : undefined },
  };
}

export const instant = false;

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(decode(slug));
  if (!post) notFound();

  const [related, site] = await Promise.all([getRelatedPosts(post, 3), getSiteInfo()]);

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.cover ? [post.cover] : undefined,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: site.name },
    publisher: { "@type": "Organization", name: site.name },
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ViewTracker postId={post.id} />
      <article>
        <header className="relative overflow-hidden">
          <span className="pointer-events-none absolute -end-24 -top-28 size-96 rounded-full bg-coral-soft blur-3xl" />
          <span className="pointer-events-none absolute -start-32 top-40 size-80 rounded-full bg-sand blur-3xl" />
          <div className="container-x relative pt-6 md:pt-10">
            <nav className="no-scrollbar flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-xs text-muted-foreground" aria-label="مسیر صفحه">
              <Link href="/" className="hover:text-coral">
                خانه
              </Link>
              <ChevronLeft className="size-3.5" />
              <Link href="/blog" className="hover:text-coral">
                مجله
              </Link>
              {post.category && (
                <>
                  <ChevronLeft className="size-3.5" />
                  <Link href={`/blog?category=${encodeURIComponent(post.category.slug)}`} className="hover:text-coral">
                    {post.category.name}
                  </Link>
                </>
              )}
            </nav>

            <div className="mx-auto mt-8 max-w-3xl text-center md:mt-12">
              {post.category && (
                <Link
                  href={`/blog?category=${encodeURIComponent(post.category.slug)}`}
                  className="inline-flex rounded-full bg-coral/10 px-3.5 py-1.5 text-xs font-extrabold text-coral transition hover:bg-coral hover:text-white"
                >
                  {post.category.name}
                </Link>
              )}
              <h1 className="mt-5 text-[clamp(1.9rem,4.8vw,3.4rem)] font-black leading-[1.45] tracking-tight text-ink">{post.title}</h1>
              {post.excerpt && <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-ink/70 md:text-lg md:leading-9">{post.excerpt}</p>}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4 text-coral" /> {faDate(post.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4 text-coral" /> {toFa(post.readingMinutes)} دقیقه مطالعه
                </span>
                {post.author && (
                  <span className="inline-flex items-center gap-1.5">
                    <PenLine className="size-4 text-coral" /> {post.author}
                  </span>
                )}
              </div>
            </div>

            {post.cover && (
              <div className="relative mx-auto mt-10 aspect-[16/8] max-w-5xl overflow-hidden rounded-[2rem] bg-sand md:mt-14 md:rounded-[2.75rem]">
                <Image src={post.cover} alt={post.coverAlt} fill priority sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
              </div>
            )}
          </div>
        </header>

        <div className="container-x py-12 md:py-16">
          {/* sanitized server-side (src/lib/server/html.ts) */}
          <div className="rich-content mx-auto max-w-3xl md:text-[1.02rem]" dangerouslySetInnerHTML={{ __html: post.content }} />

          <div className="mx-auto mt-14 flex max-w-3xl flex-col items-start justify-between gap-5 rounded-[2rem] bg-ink p-6 text-cream sm:flex-row sm:items-center md:p-8">
            <div>
              <p className="text-lg font-black">از خواندن تا چیدن، یک قدم فاصله است</p>
              <p className="mt-1 text-sm text-cream/70">محصولات منتخب {site.name} را ببینید و خانه‌تان را تازه کنید.</p>
            </div>
            <Link href="/products" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-milk hover:text-ink">
              مشاهده محصولات <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="container-x pb-24" aria-labelledby="related-posts">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 id="related-posts" className="text-2xl font-black text-ink md:text-3xl">
              بیشتر بخوانید
            </h2>
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-coral hover:underline">
              همه مطالب <ArrowLeft className="size-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
