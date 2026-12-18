import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

type Params = Record<string, string | string[] | undefined>;

function hrefFor(basePath: string, params: Params, page: number) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (k === "page" || v === undefined) continue;
    if (Array.isArray(v)) v.forEach((x) => qs.append(k, x));
    else qs.set(k, v);
  }
  if (page > 1) qs.set("page", String(page));
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}

/** Windowed page list: 1 … 4 5 [6] 7 8 … 20 */
function pages(current: number, count: number): (number | "…")[] {
  const out: (number | "…")[] = [];
  const add = (p: number | "…") => out.push(p);
  const from = Math.max(2, current - 2);
  const to = Math.min(count - 1, current + 2);
  add(1);
  if (from > 2) add("…");
  for (let p = from; p <= to; p++) add(p);
  if (to < count - 1) add("…");
  if (count > 1) add(count);
  return out;
}

export function Pagination({
  tour,
  basePath,
  params,
  page,
  perPage,
  total,
}: {
  tour?: string;
  basePath: string;
  params: Params;
  page: number;
  perPage: number;
  total: number;
}) {
  const count = Math.max(1, Math.ceil(total / perPage));
  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);
  const item = "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-xs font-bold transition";

  return (
    <div data-tour={tour} className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5">
      <p className="text-xs text-muted-foreground">
        نمایش {toFa(from)} تا {toFa(to)} از {toFa(total)} مورد
      </p>
      {count > 1 && (
        <nav className="flex items-center gap-1" aria-label="صفحه‌بندی">
          {page > 1 ? (
            <Link href={hrefFor(basePath, params, page - 1)} className={cn(item, "text-ink hover:bg-ink/5")} aria-label="صفحه قبل">
              <ChevronRight className="size-4" />
            </Link>
          ) : (
            <span className={cn(item, "text-ink/25")}>
              <ChevronRight className="size-4" />
            </span>
          )}
          {pages(page, count).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} className="px-1 text-xs text-muted-foreground">
                …
              </span>
            ) : (
              <Link
                key={p}
                href={hrefFor(basePath, params, p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(item, p === page ? "bg-ink text-white" : "text-ink hover:bg-ink/5")}
              >
                {toFa(p)}
              </Link>
            ),
          )}
          {page < count ? (
            <Link href={hrefFor(basePath, params, page + 1)} className={cn(item, "text-ink hover:bg-ink/5")} aria-label="صفحه بعد">
              <ChevronLeft className="size-4" />
            </Link>
          ) : (
            <span className={cn(item, "text-ink/25")}>
              <ChevronLeft className="size-4" />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
