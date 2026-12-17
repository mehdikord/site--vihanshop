"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Check, PackageSearch, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/components/product/product-card";
import type { CatalogFacets, CatalogFilters } from "@/lib/server/catalog";
import type { ProductSummary } from "@/lib/types";
import { formatNumber, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const sorts = [
  { value: "newest", label: "جدیدترین" },
  { value: "popular", label: "محبوب‌ترین" },
  { value: "bestselling", label: "پرفروش‌ترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
] as const;

/** Filters as shown in the UI (price range resolved against the catalog bounds). */
type Filters = Omit<CatalogFilters, "min" | "max"> & { min: number; max: number };

export type CatalogResult = { items: ProductSummary[]; total: number; page: number; pageCount: number };

export function Catalog({ filters: raw, facets, result }: { filters: CatalogFilters; facets: CatalogFacets; result: CatalogResult }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const gridRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [pending, startTransition] = useTransition();
  const { priceBounds } = facets;
  const categoryMap: Record<string, { name: string; tagline: string }> = Object.fromEntries(
    facets.categories.flatMap((c) => [
      [c.slug, c] as const,
      ...c.children.map((s) => [s.slug, { name: s.name, tagline: `از دسته‌ی ${c.name}` }] as const),
    ]),
  );
  const filters: Filters = { ...raw, min: raw.min ?? priceBounds.min, max: raw.max ?? priceBounds.max };

  /** merge a patch into the URL (null/empty removes the key). Any filter change resets the page. */
  const update = (patch: Record<string, string | null>, keepPage = false) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!keepPage) params.delete("page");
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") params.delete(k);
      else params.set(k, v);
    }
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const toggleIn = (key: "category" | "material" | "color", value: string) => {
    const current = filters[key];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update({ [key]: next.join(",") });
  };

  const { page, pageCount, total } = result;
  const visible = result.items;
  const gridKey = visible.map((p) => p.id).join("-");

  useGSAP(
    () => {
      if (!gridRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-card]",
          { y: 36, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "power3.out", stagger: 0.045, clearProps: "transform,opacity" },
        );
      });
    },
    { dependencies: [gridKey], scope: gridRef, revertOnUpdate: true },
  );

  const goToPage = (p: number) => {
    update({ page: p > 1 ? String(p) : null }, true);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activeChips: { label: string; onRemove: () => void }[] = [
    ...(filters.q ? [{ label: `جستجو: ${filters.q}`, onRemove: () => update({ q: null }) }] : []),
    ...filters.category.map((c) => ({ label: categoryMap[c]?.name ?? c, onRemove: () => toggleIn("category", c) })),
    ...filters.material.map((m) => ({ label: `جنس: ${m}`, onRemove: () => toggleIn("material", m) })),
    ...filters.color.map((c) => ({ label: `رنگ: ${c}`, onRemove: () => toggleIn("color", c) })),
    ...(filters.min > facets.priceBounds.min || filters.max < priceBounds.max
      ? [{ label: `${formatNumber(filters.min)} تا ${formatNumber(filters.max)} تومان`, onRemove: () => update({ min: null, max: null }) }]
      : []),
    ...(filters.stock ? [{ label: "فقط کالاهای موجود", onRemove: () => update({ stock: null }) }] : []),
    ...(filters.deal ? [{ label: "فقط تخفیف‌دارها", onRemove: () => update({ deal: null }) }] : []),
  ];

  const clearAll = () =>
    startTransition(() => router.replace(filters.sort !== "newest" ? `${pathname}?sort=${filters.sort}` : pathname, { scroll: false }));

  const single = filters.category.length === 1 ? categoryMap[filters.category[0]] : null;
  const title = filters.q
    ? `نتایج جستجو برای «${filters.q}»`
    : single
      ? single.name
      : filters.deal
        ? "تخفیف‌های ویژه ویهان"
        : "همه محصولات ویهان شاپ";

  const filterPanel = <FilterPanel filters={filters} facets={facets} update={update} toggleIn={toggleIn} />;

  return (
    <div>
      {/* page hero */}
      <div className="relative overflow-hidden">
        <span className="pointer-events-none absolute -end-20 -top-24 size-80 rounded-full bg-sand blur-3xl" />
        <span className="pointer-events-none absolute -start-24 top-10 size-72 rounded-full bg-coral-soft blur-3xl" />
        <div className="container-x relative pb-8 pt-8 md:pb-10 md:pt-12">
          <nav className="flex items-center gap-2 text-xs text-muted-foreground" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-coral">
              خانه
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-coral">
              محصولات
            </Link>
            {single && (
              <>
                <span>/</span>
                <span className="font-semibold text-ink">{single.name}</span>
              </>
            )}
          </nav>
          <h1 className="mt-3 text-[clamp(1.9rem,5vw,3.5rem)] font-black leading-tight tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            {single ? single.tagline : "با فیلترها و مرتب‌سازی، سریع‌تر به چیزی که می‌خواهید برسید."}
          </p>

          {/* category pills */}
          <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
            <button
              type="button"
              onClick={() => update({ category: null })}
              className={cn(
                "h-10 shrink-0 rounded-full border-2 px-4 text-sm font-bold transition",
                filters.category.length === 0 ? "border-ink bg-ink text-white" : "border-ink/10 bg-milk text-ink hover:border-ink",
              )}
            >
              همه
            </button>
            {facets.categories.map((c) => {
              const active = filters.category.includes(c.slug) || c.children.some((s) => filters.category.includes(s.slug));
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => toggleIn("category", c.slug)}
                  className={cn(
                    "h-10 shrink-0 rounded-full border-2 px-4 text-sm font-bold transition",
                    active ? "border-coral bg-coral text-white" : "border-ink/10 bg-milk text-ink hover:border-coral hover:text-coral",
                  )}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div ref={topRef} className="container-x scroll-mt-28 pb-24">
        <div className="grid gap-8 lg:grid-cols-[18.5rem_1fr]">
          {/* desktop filters */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto rounded-[2rem] border border-border bg-milk p-5 no-scrollbar">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-black text-ink">
                  <SlidersHorizontal className="size-4.5 text-coral" /> فیلترها
                </h2>
                {activeChips.length > 0 && (
                  <button type="button" onClick={clearAll} className="flex items-center gap-1 text-xs font-bold text-coral hover:underline">
                    <RotateCcw className="size-3.5" /> حذف همه
                  </button>
                )}
              </div>
              {filterPanel}
            </div>
          </aside>

          <div>
            {/* toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-border bg-milk p-2.5 ps-4">
              <p className="text-sm text-muted-foreground">
                <b className="text-base font-black text-ink">{toFa(total)}</b> محصول
                {pageCount > 1 && (
                  <span className="hidden sm:inline">
                    {" "}
                    · صفحه {toFa(page)} از {toFa(pageCount)}
                  </span>
                )}
              </p>

              <div className="flex items-center gap-2">
                <Sheet>
                  <SheetTrigger asChild>
                    <button
                      type="button"
                      className="relative flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 px-4 text-sm font-bold text-ink transition hover:border-ink lg:hidden"
                    >
                      <SlidersHorizontal className="size-4" /> فیلترها
                      {activeChips.length > 0 && (
                        <span className="grid size-5 place-items-center rounded-full bg-coral text-[0.65rem] text-white">{toFa(activeChips.length)}</span>
                      )}
                    </button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[90%] gap-0 overflow-y-auto border-0 bg-milk p-0 data-[side=right]:w-[90%] sm:max-w-sm">
                    <SheetHeader className="border-b border-border p-5">
                      <SheetTitle className="flex items-center gap-2 text-lg font-black">
                        <SlidersHorizontal className="size-5 text-coral" /> فیلتر محصولات
                      </SheetTitle>
                      <SheetDescription>{toFa(total)} محصول مطابق با انتخاب شما</SheetDescription>
                    </SheetHeader>
                    <div className="px-5 pb-8">{filterPanel}</div>
                  </SheetContent>
                </Sheet>

                <Select value={filters.sort} onValueChange={(v) => update({ sort: v === "newest" ? null : v })}>
                  <SelectTrigger className="h-11! min-w-40 rounded-full border-2 border-ink/10 bg-milk px-4 text-sm font-bold" aria-label="مرتب‌سازی">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {sorts.map((s) => (
                      <SelectItem key={s.value} value={s.value} className="rounded-xl py-2.5 font-medium">
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* desktop quick sort tabs */}
            <div className="no-scrollbar mt-4 hidden items-center gap-1 overflow-x-auto md:flex">
              <span className="me-2 text-xs font-bold text-muted-foreground">مرتب‌سازی:</span>
              {sorts.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => update({ sort: s.value === "newest" ? null : s.value })}
                  className={cn(
                    "h-9 shrink-0 rounded-full px-3.5 text-sm font-semibold transition",
                    filters.sort === s.value ? "bg-coral/10 font-extrabold text-coral" : "text-muted-foreground hover:bg-ink/5 hover:text-ink",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* active chips */}
            {activeChips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="group flex h-9 items-center gap-1.5 rounded-full bg-ink ps-3.5 pe-2 text-xs font-bold text-white transition hover:bg-coral"
                  >
                    {chip.label}
                    <span className="grid size-5 place-items-center rounded-full bg-milk/20">
                      <X className="size-3" />
                    </span>
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="h-9 px-2 text-xs font-bold text-coral hover:underline">
                  پاک کردن همه
                </button>
              </div>
            )}

            {/* grid */}
            {visible.length > 0 ? (
              <div ref={gridRef} aria-busy={pending} className={cn("mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-3 2xl:grid-cols-4 transition-opacity", pending && "opacity-50")}>
                {visible.map((p, i) => (
                  <div key={p.id} data-card>
                    <ProductCard product={p} priority={i < 3} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center rounded-[2rem] border-2 border-dashed border-border bg-milk px-6 py-20 text-center">
                <span className="grid size-24 place-items-center rounded-full bg-coral-soft">
                  <PackageSearch className="size-11 text-coral" strokeWidth={1.5} />
                </span>
                <h3 className="mt-6 text-xl font-black text-ink">محصولی با این مشخصات پیدا نشد</h3>
                <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
                  فیلترها را کمتر یا عبارت جستجو را عوض کنید تا محصولات بیشتری ببینید.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-coral px-7 text-sm font-bold text-white hover:bg-coral-dark"
                >
                  <RotateCcw className="size-4" /> حذف همه فیلترها
                </button>
              </div>
            )}

            {/* pagination */}
            {pageCount > 1 && (
              <nav className="mt-14 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" aria-label="صفحه‌بندی">
                <button
                  type="button"
                  aria-label="صفحه قبلی"
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                  className="flex h-10 items-center gap-1.5 rounded-full border-2 border-ink/10 bg-milk px-3 text-sm font-bold text-ink transition enabled:hover:border-ink disabled:opacity-35 sm:h-12 sm:px-4"
                >
                  <ArrowRight className="size-4" /> <span className="hidden sm:inline">قبلی</span>
                </button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    aria-current={p === page ? "page" : undefined}
                    className={cn(
                      "grid size-10 place-items-center rounded-full text-sm font-extrabold transition sm:size-12",
                      p === page ? "bg-coral text-white shadow-lg shadow-coral/30" : "bg-milk text-ink hover:bg-ink hover:text-white",
                    )}
                  >
                    {toFa(p)}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="صفحه بعدی"
                  onClick={() => goToPage(page + 1)}
                  disabled={page === pageCount}
                  className="flex h-10 items-center gap-1.5 rounded-full border-2 border-ink/10 bg-milk px-3 text-sm font-bold text-ink transition enabled:hover:border-ink disabled:opacity-35 sm:h-12 sm:px-4"
                >
                  <span className="hidden sm:inline">بعدی</span> <ArrowLeft className="size-4" />
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function FilterPanel({
  filters,
  facets,
  update,
  toggleIn,
}: {
  filters: Filters;
  facets: CatalogFacets;
  update: (patch: Record<string, string | null>) => void;
  toggleIn: (key: "category" | "material" | "color", value: string) => void;
}) {
  return (
    <div>
      <SearchBox key={filters.q} initial={filters.q} onSubmit={(q) => update({ q: q || null })} />

      <div className="mt-4 space-y-2">
        <ToggleRow label="فقط کالاهای موجود" checked={filters.stock} onChange={(v) => update({ stock: v ? "1" : null })} />
        <ToggleRow label="فقط تخفیف‌دارها" checked={filters.deal} onChange={(v) => update({ deal: v ? "1" : null })} />
      </div>

      <Accordion type="multiple" defaultValue={["category", "price", "material", "color"]} className="mt-2">
        <AccordionItem value="category">
          <AccordionTrigger className="text-sm font-extrabold text-ink hover:no-underline">دسته‌بندی</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-1">
              {facets.categories.map((c) => {
                // only sub categories that have products (or are already selected) are worth listing
                const subs = c.children.filter((s) => s.count > 0 || filters.category.includes(s.slug));
                return (
                  <li key={c.slug}>
                    <CheckRow
                      label={c.name}
                      count={c.count}
                      checked={filters.category.includes(c.slug)}
                      onChange={() => toggleIn("category", c.slug)}
                    />
                    {subs.length > 0 && (
                      <ul className="ms-4 space-y-1 border-s border-border ps-2">
                        {subs.map((s) => (
                          <li key={s.slug} style={{ paddingInlineStart: `${(s.depth - 1) * 1.25}rem` }}>
                            <CheckRow
                              label={s.name}
                              count={s.count}
                              checked={filters.category.includes(s.slug)}
                              onChange={() => toggleIn("category", s.slug)}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-extrabold text-ink hover:no-underline">محدوده قیمت</AccordionTrigger>
          <AccordionContent>
            <PriceRange
              key={`${filters.min}-${filters.max}`}
              bounds={facets.priceBounds}
              min={filters.min}
              max={filters.max}
              onCommit={(min, max) =>
                update({
                  min: min > facets.priceBounds.min ? String(min) : null,
                  max: max < facets.priceBounds.max ? String(max) : null,
                })
              }
            />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="material">
          <AccordionTrigger className="text-sm font-extrabold text-ink hover:no-underline">جنس محصول</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-1">
              {facets.materials.map((m) => (
                <li key={m.name}>
                  <CheckRow
                    label={m.name}
                    count={m.count}
                    checked={filters.material.includes(m.name)}
                    onChange={() => toggleIn("material", m.name)}
                  />
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="color" className="border-b-0">
          <AccordionTrigger className="text-sm font-extrabold text-ink hover:no-underline">رنگ</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-wrap gap-2.5 p-1">
              {facets.colors.map((c) => {
                const active = filters.color.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`رنگ ${c.name}`}
                    aria-pressed={active}
                    onClick={() => toggleIn("color", c.name)}
                    className={cn(
                      "relative grid size-9 place-items-center rounded-full border border-black/10 shadow-inner transition hover:scale-110",
                      active && "ring-2 ring-coral ring-offset-2",
                    )}
                    style={{ background: c.hex }}
                  >
                    {active && <Check className="size-4 text-white mix-blend-difference" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function SearchBox({ initial, onSubmit }: { initial: string; onSubmit: (q: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <form
      className="relative mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value.trim());
      }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        type="search"
        placeholder="جستجو در محصولات…"
        aria-label="جستجو در محصولات"
        className="h-11 w-full rounded-full border border-border bg-cream pe-4 ps-10 text-sm outline-none transition focus:border-coral focus:ring-4 focus:ring-coral/15"
      />
      <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </form>
  );
}

function CheckRow({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-sm transition hover:bg-cream">
      <Checkbox checked={checked} onCheckedChange={onChange} className="size-5 rounded-md data-[state=checked]:border-coral data-[state=checked]:bg-coral" />
      <span className={cn("flex-1", checked ? "font-bold text-ink" : "text-ink/80")}>{label}</span>
      <span className="text-xs text-muted-foreground">{toFa(count)}</span>
    </label>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-2xl bg-cream px-3.5 py-3 text-sm font-bold text-ink"
    >
      {label}
      <span className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-coral" : "bg-ink/15")}>
        <span
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-milk shadow transition-[inset-inline-start]",
            checked ? "start-[1.375rem]" : "start-0.5",
          )}
        />
      </span>
    </button>
  );
}

function PriceRange({
  min,
  max,
  bounds,
  onCommit,
}: {
  min: number;
  max: number;
  bounds: { min: number; max: number };
  onCommit: (min: number, max: number) => void;
}) {
  const [value, setValue] = useState<[number, number]>([min, max]);
  return (
    <div className="px-1 pt-2">
      <Slider
        value={value}
        min={bounds.min}
        max={bounds.max}
        step={Math.max(1000, Math.round((bounds.max - bounds.min) / 100 / 1000) * 1000)}
        minStepsBetweenThumbs={1}
        onValueChange={(v) => setValue([v[0], v[1]])}
        onValueCommit={(v) => onCommit(v[0], v[1])}
        aria-label="محدوده قیمت"
      />
      <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs">
        <div className="rounded-xl bg-cream px-2 py-2">
          <span className="text-muted-foreground">از</span>
          <p className="font-extrabold text-ink">{formatNumber(value[0])}</p>
        </div>
        <div className="rounded-xl bg-cream px-2 py-2">
          <span className="text-muted-foreground">تا</span>
          <p className="font-extrabold text-ink">{formatNumber(value[1])}</p>
        </div>
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="container-x py-12">
      <div className="h-10 w-72 animate-pulse rounded-full bg-muted" />
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-[1.75rem] bg-muted" />
        ))}
      </div>
    </div>
  );
}
