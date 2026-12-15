"use client";

import { useState, useTransition } from "react";
import { BadgeCheck, MessageSquarePlus, Reply, Star, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { submitReviewAction } from "@/app/(shop)/_actions/review";
import type { ReviewSummary } from "@/lib/server/catalog";
import { toFa } from "@/lib/format";
import { useAuth } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Stars } from "./price";

const tones = ["bg-coral-soft", "bg-sand", "bg-sand", "bg-sand", "bg-sand", "bg-coral-soft"];

export function Reviews({
  productId,
  summary,
  rating,
  reviewCount,
}: {
  productId: number;
  summary: ReviewSummary;
  rating: number;
  reviewCount: number;
}) {
  const { reviews, distribution } = summary;
  const [stars, setStars] = useState(5);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const user = useAuth((s) => s.user);
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [liked, setLiked] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const total = distribution.reduce((a, d) => a + d.count, 0);
  const dist = distribution.map((d) => ({ s: d.stars, pct: total ? Math.round((d.count / total) * 100) : 0 }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (body.trim().length < 10) {
      setErrors({ body: "لطفاً نظر خود را کمی کامل‌تر بنویسید (حداقل ۱۰ کاراکتر)" });
      return;
    }
    startTransition(async () => {
      const res = await submitReviewAction({ productId, rating: stars, name: user ? "" : name, body, website });
      if (!res.ok) {
        setErrors(res.errors ?? {});
        toast.error(res.message);
        return;
      }
      setErrors({});
      setBody("");
      setName("");
      setStars(5);
      toast.success(res.message ?? "نظر شما ثبت شد");
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[20rem_1fr] lg:gap-12">
      {/* summary + form */}
      <div className="space-y-5">
        <div className="rounded-[2rem] bg-ink p-6 text-white">
          <div className="flex items-end gap-3">
            <span className="font-display text-7xl leading-none text-apricot">{toFa(rating.toFixed(1))}</span>
            <div className="pb-1.5">
              <Stars value={rating} />
              <p className="mt-1 text-xs text-white/60">از مجموع {toFa(reviewCount)} نظر</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2">
            {dist.map((d) => (
              <li key={d.s} className="flex items-center gap-2.5 text-xs">
                <span className="flex w-7 items-center gap-0.5 font-bold">
                  {toFa(d.s)} <Star className="size-3 fill-apricot text-apricot" />
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-milk/10">
                  <span className="block h-full rounded-full bg-gradient-to-l from-apricot to-coral" style={{ width: `${d.pct}%` }} />
                </span>
                <span className="w-9 text-end text-white/60">{toFa(d.pct)}٪</span>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="relative rounded-[2rem] border border-border bg-milk p-6">
          <h3 className="flex items-center gap-2 text-base font-black text-ink">
            <MessageSquarePlus className="size-5 text-coral" /> نظر شما چیست؟
          </h3>
          <div className="mt-4 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStars(i)}
                onMouseEnter={() => setHover(i)}
                aria-label={`${toFa(i)} ستاره`}
                className="transition-transform hover:scale-125"
              >
                <Star className={cn("size-8", i <= (hover || stars) ? "fill-coral text-coral" : "fill-ink/10 text-transparent")} />
              </button>
            ))}
          </div>
          {/* honeypot */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="absolute -start-[9999px] size-px opacity-0"
          />
          {user ? (
            <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-xs text-muted-foreground">
              با نام <b className="text-ink">{user.fullName || "کاربر ویهان"}</b> منتشر می‌شود.
            </p>
          ) : (
            <input
              value={name}
              maxLength={60}
              aria-label="نام شما"
              onChange={(e) => setName(e.target.value)}
              placeholder="نام شما (اختیاری)"
              className="mt-4 h-12 w-full rounded-2xl border border-border bg-cream px-4 text-sm outline-none transition focus:border-coral focus:ring-4 focus:ring-coral/15"
            />
          )}
          <textarea
            value={body}
            maxLength={2000}
            aria-label="متن نظر"
            aria-invalid={!!errors.body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="تجربه‌ی خود از این محصول را بنویسید…"
            rows={4}
            className="mt-3 w-full resize-none rounded-2xl border border-border bg-cream px-4 py-3 text-sm leading-7 outline-none transition focus:border-coral focus:ring-4 focus:ring-coral/15"
          />
          {errors.body && <p className="mt-2 text-xs font-bold text-coral">{errors.body}</p>}
          <button
            type="submit"
            disabled={pending}
            className="mt-3 h-12 w-full rounded-full bg-ink text-sm font-extrabold text-white transition hover:bg-coral disabled:opacity-60"
          >
            {pending ? "در حال ثبت…" : "ثبت نظر"}
          </button>
          <p className="mt-3 text-center text-[0.7rem] leading-5 text-muted-foreground">نظرها پس از بررسی و تایید نمایش داده می‌شوند.</p>
        </form>
      </div>

      {/* list */}
      {reviews.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-border bg-milk px-6 py-16 text-center">
          <MessageSquarePlus className="size-10 text-coral" strokeWidth={1.5} />
          <p className="mt-4 text-base font-black text-ink">هنوز نظری برای این محصول ثبت نشده</p>
          <p className="mt-1.5 text-sm text-muted-foreground">اولین نفری باشید که تجربه‌اش را به اشتراک می‌گذارد.</p>
        </div>
      )}
      <ul className={cn("space-y-4", reviews.length === 0 && "hidden")}>
        {reviews.map((r, i) => {
          const isLiked = liked.includes(r.id);
          return (
            <li key={r.id} className="rounded-[2rem] border border-border bg-milk p-5 md:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={cn("grid size-12 shrink-0 place-items-center rounded-full text-lg font-black text-ink", tones[i % tones.length])}>
                    {r.author.charAt(0)}
                  </span>
                  <div>
                    <p className="flex flex-wrap items-center gap-x-2 text-sm font-extrabold text-ink">
                      {r.author}
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-ink/10 px-2 py-0.5 text-[0.65rem] font-bold text-ink">
                          <BadgeCheck className="size-3" /> خریدار
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {r.city && `${r.city} · `}
                      {r.date}
                    </p>
                  </div>
                </div>
                <Stars value={r.rating} />
              </div>
              {r.title && <h4 className="mt-4 text-sm font-extrabold text-ink">{r.title}</h4>}
              <p className={cn("whitespace-pre-line text-sm leading-8 text-ink/75", r.title ? "mt-1.5" : "mt-4")}>{r.body}</p>
              {r.reply && (
                <div className="mt-4 rounded-2xl bg-cream p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-coral">
                    <Reply className="size-3.5" /> پاسخ ویهان
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-7 text-ink/80">{r.reply}</p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setLiked((l) => (isLiked ? l.filter((x) => x !== r.id) : [...l, r.id]))}
                className={cn(
                  "mt-3 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition",
                  isLiked ? "bg-coral text-white" : "bg-cream text-muted-foreground hover:text-ink",
                )}
              >
                <ThumbsUp className="size-3.5" /> مفید بود
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
