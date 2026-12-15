import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageSquareText, Star } from "lucide-react";
import { ReviewList } from "@/components/account/review-list";
import { EmptyState, PageTitle, Panel, PanelHeader, buttonClass } from "@/components/account/ui";
import { toFa } from "@/lib/format";
import { getAwaitingReviews, getMyReviews } from "@/lib/server/account";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "دیدگاه‌های من" };
// per-customer page (session + live data)
export const instant = false;

export default async function ReviewsPage() {
  const user = await requireUser("/users/reviews");
  const [reviews, awaiting] = await Promise.all([getMyReviews(user.id), getAwaitingReviews(user.id, 12)]);

  return (
    <>
      <PageTitle title="دیدگاه‌های من" description="دیدگاه‌هایی که درباره‌ی محصولات نوشته‌اید و کالاهایی که منتظر نظر شما هستند." />

      {awaiting.length > 0 && (
        <section className="mb-8">
          <PanelHeader title={`منتظر دیدگاه شما (${toFa(awaiting.length)})`} icon={Star} />
          <ul className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 2xl:grid-cols-4">
            {awaiting.map((p) => (
              <li key={p.id} className="w-40 shrink-0 snap-start md:w-auto">
                <Link href={`/products/${p.slug}#reviews`} className="group block rounded-[1.5rem] border border-border/80 bg-milk p-2.5 transition hover:border-coral">
                  <span className="relative block aspect-square overflow-hidden rounded-2xl bg-sand">
                    {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="(min-width: 768px) 220px, 160px" className="object-cover transition duration-500 group-hover:scale-105" />}
                  </span>
                  <span className="mt-2.5 line-clamp-1 px-1 text-sm font-bold text-ink">{p.name}</span>
                  <span className="mt-2 flex h-9 items-center justify-center gap-1.5 rounded-full bg-coral/10 text-xs font-extrabold text-coral transition group-hover:bg-coral group-hover:text-white">
                    <Star className="size-3.5" /> نوشتن دیدگاه
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <PanelHeader title="دیدگاه‌های ثبت‌شده" icon={MessageSquareText} />
      {reviews.length ? (
        <ReviewList reviews={reviews} />
      ) : (
        <Panel>
          <EmptyState
            icon={MessageSquareText}
            title="هنوز دیدگاهی ننوشته‌اید"
            text="از صفحه‌ی هر محصول می‌توانید امتیاز بدهید و تجربه‌تان را با بقیه به اشتراک بگذارید."
            action={
              <Link href="/products" className={buttonClass.outline}>
                دیدن محصولات
              </Link>
            }
          />
        </Panel>
      )}
    </>
  );
}
