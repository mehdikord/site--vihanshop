"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Loader2, MessageSquareReply, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteReviewAction } from "@/app/(shop)/users/actions";
import type { MyReview } from "@/lib/server/account";
import { faDate, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

const statusMeta: Record<MyReview["status"], { label: string; tone: string; hint: string }> = {
  pending: { label: "در انتظار بررسی", tone: "bg-sand text-ink", hint: "پس از بررسی کارشناسان روی صفحه‌ی محصول نمایش داده می‌شود." },
  approved: { label: "منتشر شده", tone: "bg-emerald-100 text-emerald-800", hint: "" },
  rejected: { label: "تایید نشد", tone: "bg-destructive/10 text-destructive", hint: "این دیدگاه با قوانین انتشار هم‌خوانی نداشت." },
};

export function ReviewList({ reviews }: { reviews: MyReview[] }) {
  return (
    <ul className="space-y-3">
      {reviews.map((r) => (
        <ReviewItem key={r.id} review={r} />
      ))}
    </ul>
  );
}

function ReviewItem({ review: r }: { review: MyReview }) {
  const [pending, start] = useTransition();
  const meta = statusMeta[r.status];
  return (
    <li className="rounded-[1.5rem] border border-border/80 bg-milk p-4 md:p-5">
      <div className="flex items-start gap-3.5">
        <Link href={`/products/${r.product.slug}`} className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-sand">
          {r.product.image && <Image src={r.product.image} alt={r.product.name} fill sizes="64px" className="object-cover" />}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href={`/products/${r.product.slug}`} className="line-clamp-1 text-sm font-extrabold text-ink hover:text-coral">
              {r.product.name}
            </Link>
            <span className={cn("rounded-full px-3 py-1 text-xs font-bold", meta.tone)}>{meta.label}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-0.5" aria-label={`${toFa(r.rating)} از ۵ ستاره`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className={cn("size-3.5", i <= r.rating ? "fill-apricot text-apricot" : "text-ink/15")} />
              ))}
            </span>
            <span>{faDate(r.createdAt)}</span>
            {r.verified && (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <BadgeCheck className="size-3.5" /> خریدار این کالا
              </span>
            )}
          </div>
        </div>
      </div>

      {r.title && <p className="mt-4 text-sm font-extrabold text-ink">{r.title}</p>}
      <p className={cn("whitespace-pre-line text-sm leading-7 text-ink/80", r.title ? "mt-1" : "mt-4")}>{r.body}</p>

      {r.adminReply && (
        <div className="mt-4 rounded-2xl bg-cream p-4">
          <p className="flex items-center gap-1.5 text-xs font-black text-coral">
            <MessageSquareReply className="size-4" /> پاسخ ویهان شاپ
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-7 text-ink/80">{r.adminReply}</p>
        </div>
      )}

      {r.status !== "approved" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border pt-3">
          <p className="text-xs text-muted-foreground">{meta.hint}</p>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await deleteReviewAction(r.id);
                if (res.ok) toast.success(res.message);
                else toast.error(res.message);
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-destructive transition hover:bg-destructive/10"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            حذف دیدگاه
          </button>
        </div>
      )}
    </li>
  );
}
