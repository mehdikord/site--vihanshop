"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  max = 10,
  onChange,
  size = "md",
  removable = false,
  className,
}: {
  value: number;
  max?: number;
  onChange: (value: number) => void;
  size?: "sm" | "md";
  /** show a trash icon instead of minus when value is 1 */
  removable?: boolean;
  className?: string;
}) {
  const btn = cn(
    "grid place-items-center rounded-full text-ink transition hover:bg-coral hover:text-white disabled:pointer-events-none disabled:opacity-30",
    size === "sm" ? "size-7" : "size-9",
  );
  const showTrash = removable && value <= 1;
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-milk",
        size === "sm" ? "gap-1 p-0.5" : "gap-2 p-1",
        className,
      )}
    >
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="افزایش تعداد">
        <Plus className="size-4" />
      </button>
      <span className={cn("min-w-6 text-center font-bold tabular-nums", size === "sm" ? "text-sm" : "text-base")}>
        {toFa(value)}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={!removable && value <= 1}
        aria-label={showTrash ? "حذف از سبد" : "کاهش تعداد"}
      >
        {showTrash ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
      </button>
    </div>
  );
}
