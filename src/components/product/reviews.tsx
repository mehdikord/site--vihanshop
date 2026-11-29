"use client";

import { useState } from "react";
import { BadgeCheck, MessageSquarePlus, Star, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import type { Review } from "@/lib/data/reviews";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Stars } from "./price";

const tones = ["bg-coral-soft", "bg-sand", "bg-sand", "bg-sand", "bg-sand", "bg-coral-soft"];

export function Reviews({
  initial,
  rating,
  reviewCount,
}: {
  initial: Review[];
  rating: number;
  reviewCount: number;
}) {
  const [reviews, setReviews] = useState(initial);
  const [stars, setStars] = useState(5);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [liked, setLiked] = useState<string[]>([]);

  // sample distribution derived from the average rating
  const dist = [5, 4, 3, 2, 1].map((s) => {
    const base = s === 5 ? rating - 3.9 : s === 4 ? 5.15 - rating : s === 3 ? 0.07 : 0.02;
    return { s, pct: 0 + Math.max(1, Math.round(base * 100)) };
  });
  const total = dist.reduce((a, d) => a + d.pct, 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (body.trim().length < 5) {
      toast.error("لطفاً نظر خود را کمی کامل‌تر بنویسید");
      return;
    }
    setReviews((r) => [
      {
        id: `local-${r.length}`,
        author: name.trim() || "کاربر ویهان",
        city: "",
        rating: stars,
        title: "نظر شما",
        body: body.trim(),
        date: "همین حالا",
        verified: false,
      },
      ...r,
    ]);
    setBody("");
    setName("");
    setStars(5);
    toast.success("نظر شما ثبت شد؛ ممنون از همراهی‌تان 🌿");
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
                  <span className="block h-full rounded-full bg-gradient-to-l from-apricot to-coral" style={{ width: `${(d.pct / total) * 100}%` }} />
                </span>
                <span className="w-9 text-end text-white/60">{toFa(Math.round((d.pct / total) * 100))}٪</span>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="rounded-[2rem] border border-border bg-milk p-6">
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
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="نام شما (اختیاری)"
            className="mt-4 h-12 w-full rounded-2xl border border-border bg-cream px-4 text-sm outline-none transition focus:border-coral focus:ring-4 focus:ring-coral/15"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="تجربه‌ی خود از این محصول را بنویسید…"
            rows={4}
            className="mt-3 w-full resize-none rounded-2xl border border-border bg-cream px-4 py-3 text-sm leading-7 outline-none transition focus:border-coral focus:ring-4 focus:ring-coral/15"
          />
          <button type="submit" className="mt-3 h-12 w-full rounded-full bg-ink text-sm font-extrabold text-white transition hover:bg-coral">
            ثبت نظر
          </button>
        </form>
      </div>

      {/* list */}
      <ul className="space-y-4">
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
              <h4 className="mt-4 text-sm font-extrabold text-ink">{r.title}</h4>
              <p className="mt-1.5 text-sm leading-8 text-ink/75">{r.body}</p>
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
