import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import { toFa } from "@/lib/format";

export function Price({
  price,
  finalPrice,
  discount,
  size = "md",
  className,
}: {
  price: number;
  finalPrice: number;
  discount: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-start leading-tight", className)}>
      {discount > 0 && (
        <span
          className={cn(
            "text-muted-foreground line-through decoration-coral/60",
            size === "lg" ? "text-base" : "text-xs",
          )}
        >
          {formatNumber(price)}
        </span>
      )}
      <span className="flex items-baseline gap-1">
        <span
          className={cn(
            "font-extrabold tracking-tight text-ink",
            size === "sm" && "text-sm",
            size === "md" && "text-base md:text-lg",
            size === "lg" && "text-3xl md:text-4xl",
          )}
        >
          {formatNumber(finalPrice)}
        </span>
        <span className={cn("text-muted-foreground", size === "lg" ? "text-sm" : "text-[0.7rem]")}>تومان</span>
      </span>
    </div>
  );
}

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold text-ink", className)}>
      <Star className="size-3.5 fill-coral text-coral" />
      {toFa(value.toFixed(1))}
      {count !== undefined && <span className="font-normal text-muted-foreground">({toFa(count)})</span>}
    </span>
  );
}

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`امتیاز ${toFa(value)} از ۵`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn("size-4", i <= Math.round(value) ? "fill-coral text-coral" : "fill-ink/10 text-transparent")}
        />
      ))}
    </span>
  );
}

export function DiscountBadge({ discount, className }: { discount: number; className?: string }) {
  if (!discount) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-coral px-2.5 py-1 text-xs font-extrabold text-white shadow-sm shadow-coral/30",
        className,
      )}
    >
      {toFa(discount)}٪
    </span>
  );
}
