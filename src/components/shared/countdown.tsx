"use client";

import { useEffect, useState } from "react";
import { pad2 } from "@/lib/format";
import { cn } from "@/lib/utils";

const KEY = "vihan-deal-deadline";
const WINDOW_MS = (2 * 24 + 7) * 3600 * 1000 + 42 * 60 * 1000; // 2 days, 7h, 42m

/** A rolling demo deadline kept in localStorage so every visit sees a consistent timer. */
function getDeadline(): number {
  const now = Date.now();
  try {
    const stored = Number(window.localStorage.getItem(KEY));
    if (stored && stored > now) return stored;
    const next = now + WINDOW_MS;
    window.localStorage.setItem(KEY, String(next));
    return next;
  } catch {
    return now + WINDOW_MS;
  }
}

type Parts = { d: number; h: number; m: number; s: number };

/** Counts down to the `fixed` ISO date when given, otherwise to a rolling demo deadline. */
function useCountdown(fixed?: string | null): Parts | null {
  const [parts, setParts] = useState<Parts | null>(null);
  useEffect(() => {
    const fixedAt = fixed ? Date.parse(fixed) : NaN;
    let deadline = Number.isFinite(fixedAt) ? fixedAt : getDeadline();
    const tick = () => {
      let diff = deadline - Date.now();
      if (diff <= 0 && !Number.isFinite(fixedAt)) {
        deadline = getDeadline();
        diff = deadline - Date.now();
      }
      diff = Math.max(0, diff);
      const sec = Math.floor(diff / 1000);
      setParts({ d: Math.floor(sec / 86400), h: Math.floor((sec % 86400) / 3600), m: Math.floor((sec % 3600) / 60), s: sec % 60 });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [fixed]);
  return parts;
}

export function Countdown({
  variant = "dark",
  className,
  deadline,
}: {
  variant?: "dark" | "light" | "compact";
  className?: string;
  /** ISO end date; omitted = rolling demo timer */
  deadline?: string | null;
}) {
  const parts = useCountdown(deadline);
  const cells: [keyof Parts, string][] = [
    ["s", "ثانیه"],
    ["m", "دقیقه"],
    ["h", "ساعت"],
    ["d", "روز"],
  ];

  if (variant === "compact") {
    return (
      <span dir="ltr" className={cn("inline-flex items-center gap-1 font-extrabold tabular-nums", className)} aria-live="off">
        {(["d", "h", "m", "s"] as const).map((k, i) => (
          <span key={k} className="flex items-center gap-1">
            {i > 0 && <span className="opacity-50">:</span>}
            <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-ink px-1.5 text-sm text-white">
              {parts ? pad2(parts[k]) : "--"}
            </span>
          </span>
        ))}
      </span>
    );
  }

  return (
    <div dir="ltr" className={cn("flex items-start gap-2 sm:gap-3", className)} role="timer" aria-label="زمان باقی‌مانده تا پایان تخفیف">
      {cells.map(([k, label], i) => (
        <div key={k} className="flex items-start gap-2 sm:gap-3">
          {i > 0 && <span className={cn("pt-3 text-2xl font-black sm:pt-4 sm:text-3xl", variant === "dark" ? "text-white/30" : "text-ink/25")}>:</span>}
          <div className="flex flex-col items-center gap-1.5">
            <span
              className={cn(
                "grid h-14 w-14 place-items-center rounded-2xl text-2xl font-black tabular-nums sm:h-[4.5rem] sm:w-[4.5rem] sm:text-4xl",
                variant === "dark" ? "bg-milk text-ink shadow-[0_6px_0_0_rgba(255,255,255,0.25)]" : "bg-ink text-white shadow-[0_6px_0_0_rgba(31,25,21,0.2)]",
                k === "s" && "bg-coral text-white shadow-[0_6px_0_0_rgba(244,80,44,0.35)]",
              )}
            >
              <span key={parts ? parts[k] : "x"} className="animate-in fade-in slide-in-from-top-2 duration-300">
                {parts ? pad2(parts[k]) : "--"}
              </span>
            </span>
            <span className={cn("text-[0.7rem] font-bold", variant === "dark" ? "text-white/60" : "text-muted-foreground")}>{label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
