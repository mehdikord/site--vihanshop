"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronLeft, LayoutGrid } from "lucide-react";
import { Accordion, Tabs } from "radix-ui";
import type { CategoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const categoryUrl = (slug: string) => `/products?category=${encodeURIComponent(slug)}`;

type MenuProps = { categories: CategoryItem[]; onClose: () => void };

function CategoryLabel({ category }: { category: CategoryItem }) {
  return (
    <>
      <span className={cn("relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl", category.tone)}>
        {category.image ? <Image src={category.image} alt="" fill sizes="36px" className="object-cover" /> : <LayoutGrid className="size-4" />}
      </span>
      <span className="min-w-0 flex-1 text-start leading-6 wrap-anywhere">{category.name}</span>
    </>
  );
}

function CategoryLinks({ category, onClose }: { category: CategoryItem; onClose: () => void }) {
  return (
    <div className="min-w-0 flex-1">
      <Link href={categoryUrl(category.slug)} onClick={onClose} className="flex min-h-11 items-center gap-2 text-sm font-bold wrap-anywhere text-coral hover:underline lg:mb-3 lg:border-b lg:pb-3 lg:text-base">
        همه محصولات {category.name} <ArrowLeft className="size-4 shrink-0" />
      </Link>
      <ul className="lg:columns-2 lg:gap-x-5">
        {category.children.map((child) => (
          <li key={child.slug} className="break-inside-avoid" style={{ paddingInlineStart: `${(child.depth - 1) * 1.25}rem` }}>
            <Link href={categoryUrl(child.slug)} prefetch={false} onClick={onClose}
              className="group/sub flex min-h-11 items-center gap-2 rounded-xl px-2 py-2 text-sm leading-6 text-ink/85 transition-colors hover:bg-coral-soft/60 hover:text-coral-dark focus-visible:bg-coral-soft">
              <span aria-hidden className={cn("shrink-0 bg-coral/40 group-hover/sub:bg-coral", child.depth > 1 ? "h-px w-3" : "size-1.5 rounded-full")} />
              <span className="wrap-anywhere">{child.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CategoryMegaMenu({ categories }: { categories: CategoryItem[] }) {
  const [mode, setMode] = useState<"hover" | "click" | null>(null);
  const open = mode !== null;
  const [selected, setSelected] = useState("");
  const hoverTimer = useRef<number | undefined>(undefined);
  const leaveTimer = useRef<number | undefined>(undefined);
  const current = categories.find((c) => c.slug === selected) ?? categories[0];
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = () => setMode(null);
  const show = (next: "hover" | "click") => {
    if (document.activeElement?.closest('[role="search"]') && next === "hover") return;
    setMode(next);
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setMode(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menu.current?.contains(document.activeElement)) trigger.current?.focus();
      setMode(null);
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", close);
    return () => {
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(leaveTimer.current);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  if (!current) return null;
  return (
    <div ref={menu} className="hidden h-[4.5rem] shrink-0 items-center lg:flex"
      onPointerEnter={(e) => {
        window.clearTimeout(leaveTimer.current);
        if (!open && e.pointerType === "mouse") show("hover");
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse" && !menu.current?.querySelector(":focus-visible")) {
          leaveTimer.current = window.setTimeout(close, 180);
        }
      }}>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls={open ? panelId : undefined}
        onClick={() => mode === "click" ? close() : show("click")}
        className="flex h-11 items-center gap-2 rounded-[0.85rem] bg-coral-soft/70 px-3 text-sm font-bold whitespace-nowrap text-coral-dark transition-colors hover:bg-coral-soft aria-expanded:bg-coral-soft">
        <LayoutGrid className="size-4" /> دسته‌بندی‌ها
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div id={panelId} className="absolute inset-x-0 top-full z-10 mx-auto max-w-6xl px-8 pt-1">
          <Tabs.Root orientation="vertical" dir="rtl" value={current.slug} onValueChange={setSelected}
            className="flex max-h-[calc(100dvh-8rem)] overflow-hidden rounded-3xl border bg-milk shadow-[0_24px_60px_-20px_rgba(32,51,41,0.35)]">
            <Tabs.List aria-label="دسته‌های محصولات" className="w-72 shrink-0 space-y-1 overflow-y-auto overscroll-contain border-e bg-cream p-3">
              {categories.map((category) => (
                <Tabs.Trigger key={category.slug} value={category.slug}
                  onPointerEnter={(e) => {
                    // Ignore brief crossings while the pointer moves diagonally towards the links.
                    if (e.pointerType === "mouse") hoverTimer.current = window.setTimeout(() => setSelected(category.slug), 100);
                  }}
                  onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                  className="flex w-full items-center gap-3 rounded-2xl p-2 text-sm font-semibold text-ink transition-colors hover:bg-coral-soft/50 focus-visible:ring-2 focus-visible:ring-inset data-[state=active]:bg-coral-soft data-[state=active]:text-coral-dark">
                  <CategoryLabel category={category} /> <ChevronLeft className="size-4" />
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <Tabs.Content key={current.slug} value={current.slug} tabIndex={-1} className="flex min-w-0 flex-1 items-start gap-6 overflow-y-auto overscroll-contain p-6">
              <CategoryLinks category={current} onClose={close} />
              {current.image && (
                <Link href={categoryUrl(current.slug)} onClick={close} className="group relative w-44 xl:w-56 shrink-0 overflow-hidden rounded-2xl bg-coral-soft">
                  <span className="relative block aspect-square overflow-hidden">
                    <Image src={current.image} alt="" fill sizes="224px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />
                  </span>
                  <span className="block p-4 text-sm leading-6 font-bold text-coral-dark">{current.tagline || current.name}</span>
                </Link>
              )}
            </Tabs.Content>
          </Tabs.Root>
        </div>
      )}
    </div>
  );
}

export function MobileCategories({ categories, onClose }: MenuProps) {
  if (!categories.length) return null;
  const row = "flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-2 text-sm font-bold text-ink";
  return (
    <nav aria-label="دسته‌بندی محصولات" className="mx-4 mt-4">
      <div className="mb-1 flex items-center justify-between gap-2 px-2 text-sm font-extrabold">
        دسته‌بندی‌ها
        <Link href="/products" onClick={onClose} className="flex min-h-11 items-center gap-1 text-xs text-coral">همه محصولات <ArrowLeft className="size-4" /></Link>
      </div>
      <Accordion.Root type="single" collapsible dir="rtl" className="divide-y rounded-2xl border bg-milk p-1">
        {categories.map((category) => category.children.length ? (
          <Accordion.Item key={category.slug} value={category.slug}>
            <Accordion.Header>
              <Accordion.Trigger className={cn(row, "group aria-expanded:bg-coral-soft aria-expanded:text-coral-dark")}>
                <CategoryLabel category={category} />
                <ChevronDown className="size-4 transition-transform group-aria-expanded:rotate-180" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="ms-6 border-s-2 border-coral-soft px-3 pb-2">
              <CategoryLinks category={category} onClose={onClose} />
            </Accordion.Content>
          </Accordion.Item>
        ) : (
          <Link key={category.slug} href={categoryUrl(category.slug)} onClick={onClose} className={row}>
            <CategoryLabel category={category} /> <ChevronLeft className="size-4" />
          </Link>
        ))}
      </Accordion.Root>
    </nav>
  );
}
