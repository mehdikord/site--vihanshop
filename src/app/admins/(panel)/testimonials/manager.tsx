"use client";

import * as React from "react";
import { Loader2, Pencil, Plus, Quote, Star, Trash2 } from "lucide-react";
import { DeleteButton, Modal, Switch, useAction } from "@/components/admin/controls";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Textarea } from "@/components/admin/ui";
import { toFa } from "@/lib/format";
import { TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { deleteTestimonialAction, saveTestimonialAction, toggleTestimonialAction } from "./actions";

type Row = { id: number; name: string; city: string; rating: number; text: string; productName: string; tone: string; sortOrder: number; isActive: boolean };

function Stars({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <span className="flex items-center gap-0.5" role={onChange ? "radiogroup" : undefined} aria-label={`${value} ستاره`}>
      {[1, 2, 3, 4, 5].map((i) =>
        onChange ? (
          <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} ستاره`} onClick={() => onChange(i)} className="rounded p-0.5 transition hover:scale-110">
            <Star className={cn("size-6", i <= value ? "fill-amber-400 text-amber-400" : "fill-ink/10 text-transparent")} />
          </button>
        ) : (
          <Star key={i} className={cn("size-3.5", i <= value ? "fill-amber-400 text-amber-400" : "fill-ink/10 text-transparent")} />
        ),
      )}
    </span>
  );
}

export function TestimonialsManager({ rows }: { rows: Row[] }) {
  const [editing, setEditing] = React.useState<Row | "new" | null>(null);
  const toggle = useAction();
  const active = rows.filter((r) => r.isActive).length;

  return (
    <>
      <PageHeader
        tour="testimonials"
        title="نظرات مشتریان"
        description={`نظرهایی که در بخش «از زبان مشتری‌ها» صفحه‌ی اصلی نمایش داده می‌شوند · ${toFa(active)} مورد فعال`}
        actions={
          <Button tour="new-testimonial" onClick={() => setEditing("new")}>
            <Plus /> نظر جدید
          </Button>
        }
      />
      {rows.length === 0 ? (
        <Card tour="testimonials-list">
          <EmptyState
            icon={Quote}
            title="هنوز نظری اضافه نشده"
            description="تجربه‌ی واقعی مشتری‌ها را اینجا اضافه کنید تا در صفحه‌ی اصلی نمایش داده شود."
            action={
              <Button onClick={() => setEditing("new")}>
                <Plus /> نظر جدید
              </Button>
            }
          />
        </Card>
      ) : (
        <div data-tour="testimonials-list" className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((r, i) => (
            <Card tour={i === 0 ? "testimonial-row" : undefined} key={r.id} className={cn("flex flex-col overflow-hidden transition", !r.isActive && "opacity-60")}>
              <div className={cn("relative flex-1 p-5", r.tone)}>
                <Quote className="absolute end-4 top-4 size-8 text-ink/10" />
                <Stars value={r.rating} />
                <p className="mt-3 line-clamp-5 text-sm leading-7 text-ink/85">{r.text}</p>
                <p className="mt-4 text-sm font-extrabold text-ink">
                  {r.name}
                  {r.city && <span className="font-medium text-muted-foreground"> · {r.city}</span>}
                </p>
                {r.productName && <p className="mt-0.5 text-xs text-muted-foreground">خریدار {r.productName}</p>}
              </div>
              <div className="flex items-center gap-2 border-t border-border/70 bg-white px-4 py-2.5">
                <Switch tour={i === 0 ? "testimonial-status" : undefined} checked={r.isActive} disabled={toggle.pending} onChange={(v) => toggle.run(() => toggleTestimonialAction(r.id, v))} />
                <Badge tone={r.isActive ? "success" : "neutral"}>{r.isActive ? "نمایش" : "پنهان"}</Badge>
                <span className="text-xs text-muted-foreground">ترتیب {toFa(r.sortOrder)}</span>
                <span className="flex-1" />
                <Button tour={i === 0 ? "testimonial-edit" : undefined} variant="ghost" size="icon-sm" aria-label={`ویرایش نظر ${r.name}`} onClick={() => setEditing(r)}>
                  <Pencil />
                </Button>
                <DeleteButton
                  tour={i === 0 ? "testimonial-delete" : undefined}
                  action={() => deleteTestimonialAction(r.id)}
                  title={`حذف نظر «${r.name}»؟`}
                  className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                  <span className="sr-only">حذف نظر {r.name}</span>
                </DeleteButton>
              </div>
            </Card>
          ))}
        </div>
      )}
      <TestimonialDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} editing={editing} onClose={() => setEditing(null)} nextOrder={rows.length} />
    </>
  );
}

function TestimonialDialog({ editing, onClose, nextOrder }: { editing: Row | "new" | null; onClose: () => void; nextOrder: number }) {
  const row = editing && editing !== "new" ? editing : null;
  const [f, setF] = React.useState({
    name: row?.name ?? "",
    city: row?.city ?? "",
    rating: row?.rating ?? 5,
    text: row?.text ?? "",
    productName: row?.productName ?? "",
    tone: row?.tone ?? (TONES[0].value as string),
    sortOrder: String(row?.sortOrder ?? nextOrder),
    isActive: row?.isActive ?? true,
  });
  const { pending, errors, run } = useAction();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const tone = (TONES.find((t) => t.value === f.tone) ?? TONES[0]).value;

  return (
    <Modal
      open={editing !== null}
      onOpenChange={(o) => !o && onClose()}
      size="lg"
      title={row ? `ویرایش نظر «${row.name}»` : "نظر جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="testimonial-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            ذخیره
          </Button>
        </>
      }
    >
      <form
        id="testimonial-form"
        className="grid gap-5 md:grid-cols-[1fr_16rem]"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveTestimonialAction({ id: row?.id ?? "", ...f, tone }), { onSuccess: onClose });
        }}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field tour="testimonial-name" label="نام مشتری" required error={errors.name}>
              <Input value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={100} autoFocus />
            </Field>
            <Field tour="testimonial-city" label="شهر" error={errors.city}>
              <Input value={f.city} onChange={(e) => set("city", e.target.value)} maxLength={60} />
            </Field>
          </div>
          <Field tour="testimonial-text" label="متن نظر" required error={errors.text} hint={`${toFa(f.text.length)} / ۱۰۰۰`}>
            <Textarea value={f.text} onChange={(e) => set("text", e.target.value)} maxLength={1000} className="min-h-32" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field tour="testimonial-product" label="محصول خریداری‌شده" error={errors.productName}>
              <Input value={f.productName} onChange={(e) => set("productName", e.target.value)} maxLength={200} placeholder="اختیاری" />
            </Field>
            <Field tour="testimonial-order" label="ترتیب نمایش" error={errors.sortOrder}>
              <Input type="number" dir="ltr" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
            </Field>
          </div>
        </div>
        <div className="space-y-4">
          <Field tour="testimonial-rating" label="امتیاز" error={errors.rating}>
            <Stars value={f.rating} onChange={(v) => set("rating", v)} />
          </Field>
          <Field tour="testimonial-tone" label="رنگ کارت">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="رنگ کارت">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={tone === t.value}
                  title={t.label}
                  onClick={() => set("tone", t.value)}
                  className={cn("size-9 rounded-full border border-black/10 transition", tone === t.value && "ring-2 ring-coral ring-offset-2")}
                  style={{ background: t.swatch }}
                >
                  <span className="sr-only">{t.label}</span>
                </button>
              ))}
            </div>
          </Field>
          <div data-tour="testimonial-preview" className={cn("rounded-2xl p-4 text-xs leading-6 text-ink/80", tone)}>
            <Stars value={f.rating} />
            <p className="mt-2 line-clamp-4">{f.text || "پیش‌نمایش متن نظر…"}</p>
            <p className="mt-2 font-extrabold text-ink">{f.name || "نام مشتری"}</p>
          </div>
          <Switch tour="testimonial-active" checked={f.isActive} onChange={(v) => set("isActive", v)} label="نمایش در صفحه‌ی اصلی" />
        </div>
      </form>
    </Modal>
  );
}
