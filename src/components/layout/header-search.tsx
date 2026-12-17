"use client";

import { useEffect, useRef, useState } from "react";
import Form from "next/form";
import Link from "next/link";
import { ArrowUpLeft, Search, X } from "lucide-react";
import type { CategoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const normalize = (value: string) => value.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s\u200c]/g, "").toLowerCase();

type SearchProps = { categories: CategoryItem[]; className?: string; onNavigate?: () => void };

export function HeaderSearch({ categories, className, onNavigate }: SearchProps) {
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const term = normalize(query);
  const matches = term
    ? categories.flatMap((c) => [c, ...c.children]).filter((c) => normalize(c.name).includes(term)).slice(0, 6)
    : categories;

  useEffect(() => {
    if (onNavigate) return;
    const shortcut = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey || !field.current?.offsetWidth) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      event.preventDefault();
      field.current.focus();
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [onNavigate]);

  const close = () => {
    setOpen(false);
    field.current?.blur();
  };

  const navigate = () => {
    close();
    onNavigate?.();
  };

  return (
    <div className={cn("relative min-w-0", className)} onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }} onKeyDown={(e) => {
      if (e.key === "Escape" && open) { e.stopPropagation(); close(); }
    }}>
      <Form action="/products" role="search" onSubmit={navigate}
        className="flex h-11 items-center gap-1 rounded-[0.95rem] border border-coral/20 bg-cream p-1 ps-4 transition focus-within:border-coral/55 focus-within:bg-white focus-within:ring-4 focus-within:ring-coral/10 md:h-12">
        <input ref={field} name="q" type="search" enterKeyHint="search" autoComplete="off" maxLength={80}
          value={query} onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
          placeholder="جستجو در ویهان شاپ…" aria-label="جستجوی محصول"
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/55 [&::-webkit-search-cancel-button]:hidden" />
        {query ? (
          <button type="button" aria-label="پاک کردن جستجو" className="grid size-9 place-items-center text-muted-foreground" onClick={() => { setQuery(""); field.current?.focus(); }}>
            <X className="size-4" />
          </button>
        ) : <kbd aria-hidden className="me-2 hidden rounded-md border bg-white px-2 py-0.5 text-xs text-muted-foreground lg:block">/</kbd>}
        <button type="submit" aria-label="جستجو" className="grid aspect-square h-full shrink-0 place-items-center rounded-[0.7rem] bg-coral text-white transition-colors hover:bg-coral-dark">
          <Search className="size-5" />
        </button>
      </Form>
      {open && (matches.length > 0 || query.trim()) && (
        <div className="absolute inset-x-0 top-full z-10 mt-2 max-h-[min(22rem,50dvh)] overflow-y-auto overscroll-contain rounded-[1.1rem] border bg-white p-4 text-sm shadow-xl shadow-ink/10">
          {matches.length > 0 && (
            <>
              <p className="mb-3 text-xs font-bold text-muted-foreground">{term ? "دسته‌بندی‌های مرتبط" : "جستجو بر اساس دسته‌بندی"}</p>
              <div className="flex flex-wrap gap-2">
                {matches.map((c) => (
                  <Link key={c.slug} prefetch={false} onClick={() => { navigate(); setQuery(""); }} href={`/products?category=${encodeURIComponent(c.slug)}`}
                    className="rounded-xl bg-coral-soft/45 px-3 py-2.5 text-xs font-semibold text-coral-dark hover:bg-coral-soft focus-visible:bg-coral-soft">
                    {c.name}
                  </Link>
                ))}
              </div>
            </>
          )}
          {query.trim() && (
            <Link href={{ pathname: "/products", query: { q: query.trim() } }} prefetch={false} onClick={navigate}
              className={cn("flex items-center justify-between gap-2 font-semibold text-coral-dark", matches.length > 0 && "mt-4 border-t pt-3")}>
              <span className="truncate">جستجوی «{query.trim()}» در محصولات</span><ArrowUpLeft className="size-4 shrink-0" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
