"use client";

import { useTourActive } from "./tour/engine";
import * as React from "react";
import { ChevronDown, Search } from "lucide-react";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import { Field, Input, Textarea } from "./ui";

/** Slug input that follows the title until the editor types in it. */
export function SlugField({
  tour,
  source,
  value,
  onChange,
  error,
  prefix,
  touched,
  onTouched,
}: {
  tour?: string;
  source: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  prefix?: string;
  touched: boolean;
  onTouched: () => void;
}) {
  const shown = touched ? value : slugify(source);
  return (
    <Field tour={tour} label="نامک (آدرس)" hint="به‌صورت خودکار از عنوان ساخته می‌شود؛ حروف فارسی و انگلیسی، عدد و خط تیره" error={error}>
      <div className="flex items-center overflow-hidden rounded-xl border border-border bg-white focus-within:border-coral focus-within:ring-4 focus-within:ring-coral/15">
        {prefix && (
          <span className="shrink-0 border-e border-border bg-cream/60 px-3 py-2.5 text-xs text-muted-foreground" dir="ltr">
            {prefix}
          </span>
        )}
        <input
          dir="auto"
          value={shown}
          onChange={(e) => {
            onTouched();
            onChange(e.target.value);
          }}
          onBlur={() => touched && onChange(slugify(value))}
          maxLength={200}
          aria-invalid={!!error}
          className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none"
        />
      </div>
    </Field>
  );
}

/** Collapsible SEO section with a live search-result preview. */
export function SeoFields({
  tour,
  title,
  description,
  onTitle,
  onDescription,
  fallbackTitle,
  fallbackDescription,
  url,
  errors = {},
  defaultOpen = false,
}: {
  tour?: string;
  title: string;
  description: string;
  onTitle: (v: string) => void;
  onDescription: (v: string) => void;
  fallbackTitle: string;
  fallbackDescription: string;
  url: string;
  errors?: Record<string, string>;
  defaultOpen?: boolean;
}) {
  const guided = useTourActive();
  const [expanded, setOpen] = React.useState(defaultOpen || !!title || !!description);
  const open = expanded || (!!tour && guided);
  const shownTitle = title || fallbackTitle || "عنوان صفحه";
  const shownDesc = description || fallbackDescription || "توضیحات صفحه در نتایج جستجو";
  return (
    <div className="rounded-xl border border-border">
      <button data-tour={tour} type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-sm font-bold text-ink" aria-expanded={open}>
        <span className="flex items-center gap-2">
          <Search className="size-4 text-coral" /> تنظیمات سئو
        </span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-border/70 p-4">
          <div className="rounded-xl bg-cream/60 p-3.5">
            <p className="truncate text-xs text-emerald-700" dir="ltr">
              {url}
            </p>
            <p className="mt-1 line-clamp-1 text-[0.95rem] font-bold text-[#1a0dab]">{shownTitle}</p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-ink/70">{shownDesc}</p>
          </div>
          <Field tour={tour && `${tour}-title`} label="عنوان سئو" hint={`${title.length.toLocaleString("fa-IR")} از ۶۰ کاراکتر پیشنهادی`} error={errors.metaTitle}>
            <Input value={title} onChange={(e) => onTitle(e.target.value)} maxLength={255} placeholder={fallbackTitle} />
          </Field>
          <Field tour={tour && `${tour}-description`} label="توضیحات سئو" hint={`${description.length.toLocaleString("fa-IR")} از ۱۶۰ کاراکتر پیشنهادی`} error={errors.metaDescription}>
            <Textarea value={description} onChange={(e) => onDescription(e.target.value)} maxLength={500} className="min-h-20" placeholder={fallbackDescription} />
          </Field>
        </div>
      )}
    </div>
  );
}
