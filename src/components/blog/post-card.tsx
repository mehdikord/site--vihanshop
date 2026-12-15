import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Clock } from "lucide-react";
import type { PostCard as Post } from "@/lib/server/blog";
import { faDate, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PostCard({ post, featured = false, priority = false }: { post: Post; featured?: boolean; priority?: boolean }) {
  return (
    <article
      className={cn(
        "group relative flex overflow-hidden rounded-[2rem] border border-border bg-milk transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_70px_-45px_rgba(31,25,21,0.55)]",
        featured ? "flex-col md:grid md:grid-cols-[1.15fr_1fr]" : "flex-col",
      )}
    >
      <Link
        href={`/blog/${post.slug}`}
        className={cn("relative block overflow-hidden bg-sand", featured ? "aspect-[16/10] md:aspect-auto md:min-h-[24rem]" : "aspect-[16/10]")}
        tabIndex={-1}
        aria-hidden="true"
      >
        {post.cover && (
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            priority={priority}
            sizes={featured ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        )}
      </Link>

      <div className={cn("flex flex-1 flex-col", featured ? "p-6 md:p-10" : "p-5 md:p-6")}>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {post.category && (
            <Link
              href={`/blog?category=${encodeURIComponent(post.category.slug)}`}
              className="relative z-10 rounded-full bg-coral/10 px-3 py-1 font-extrabold text-coral transition hover:bg-coral hover:text-white"
            >
              {post.category.name}
            </Link>
          )}
          <span>{faDate(post.publishedAt)}</span>
          <span className="size-1 rounded-full bg-ink/20" />
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> {toFa(post.readingMinutes)} دقیقه مطالعه
          </span>
        </div>

        <h3
          className={cn(
            "mt-4 font-black leading-[1.55] text-ink transition-colors group-hover:text-coral",
            featured ? "text-[clamp(1.4rem,3vw,2.25rem)]" : "line-clamp-2 text-lg",
          )}
        >
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p className={cn("mt-3 text-sm leading-8 text-ink/70", featured ? "line-clamp-4 md:text-base md:leading-9" : "line-clamp-3")}>{post.excerpt}</p>
        )}

        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-extrabold text-ink">
          ادامه مطلب
          <ArrowUpLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1" />
        </span>
      </div>
    </article>
  );
}
