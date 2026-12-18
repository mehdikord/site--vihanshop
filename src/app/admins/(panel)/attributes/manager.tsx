"use client";

import * as React from "react";
import { Layers, Loader2, Palette, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteButton, Modal, useAction } from "@/components/admin/controls";
import { Button, Card, CardHeader, EmptyState, Field, Input, PageHeader } from "@/components/admin/ui";
import { toFa } from "@/lib/format";
import { SWATCH_RE } from "@/lib/tones";
import { deleteColorAction, deleteMaterialAction, saveColorAction, saveMaterialAction } from "./actions";

type ColorRow = { id: number; name: string; hex: string; sortOrder: number; productsCount: number };
type MaterialRow = { id: number; name: string; sortOrder: number; productsCount: number };

type Editing = { kind: "color"; row: ColorRow | null } | { kind: "material"; row: MaterialRow | null } | null;

export function AttributesManager({ colors, materials }: { colors: ColorRow[]; materials: MaterialRow[] }) {
  const [editing, setEditing] = React.useState<Editing>(null);

  return (
    <>
      <PageHeader tour="attributes" title="رنگ و جنس" description="ویژگی‌هایی که برای فیلتر محصولات در فروشگاه استفاده می‌شوند." />
      <div className="grid gap-6 max-lg:in-[.driver-active]:grid-cols-1 lg:grid-cols-2">
        <Card tour="color-list">
          <CardHeader
            title="رنگ‌ها"
            description="کد رنگ یا یک گرادیان (برای محصولات چندرنگ)"
            actions={
              <Button tour="new-color" size="sm" onClick={() => setEditing({ kind: "color", row: null })}>
                <Plus /> رنگ جدید
              </Button>
            }
          />
          {colors.length === 0 ? (
            <EmptyState icon={Palette} title="رنگی ثبت نشده" />
          ) : (
            <ul className="divide-y divide-border/60">
              {colors.map((c, i) => (
                <li data-tour={i === 0 ? "color-row" : undefined} key={c.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="size-9 shrink-0 rounded-full border border-black/10 shadow-inner" style={{ background: SWATCH_RE.test(c.hex) ? c.hex : undefined }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-ink">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground" dir="ltr">
                      {c.hex}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{toFa(c.productsCount)} محصول</span>
                  <Button tour={i === 0 ? "color-edit" : undefined} variant="ghost" size="icon-sm" aria-label={`ویرایش ${c.name}`} onClick={() => setEditing({ kind: "color", row: c })}>
                    <Pencil />
                  </Button>
                  <DeleteButton
                    tour={i === 0 ? "color-delete" : undefined}
                    action={() => deleteColorAction(c.id)}
                    title={`حذف رنگ «${c.name}»؟`}
                    description={c.productsCount ? `رنگ از ${toFa(c.productsCount)} محصول برداشته می‌شود.` : undefined}
                    className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                    <span className="sr-only">حذف {c.name}</span>
                  </DeleteButton>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card tour="material-list">
          <CardHeader
            title="جنس‌ها"
            description="جنس یا متریال اصلی محصول"
            actions={
              <Button tour="new-material" size="sm" onClick={() => setEditing({ kind: "material", row: null })}>
                <Plus /> جنس جدید
              </Button>
            }
          />
          {materials.length === 0 ? (
            <EmptyState icon={Layers} title="جنسی ثبت نشده" />
          ) : (
            <ul className="divide-y divide-border/60">
              {materials.map((m, i) => (
                <li data-tour={i === 0 ? "material-row" : undefined} key={m.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sand/70 text-ink/60">
                    <Layers className="size-4" />
                  </span>
                  <p className="min-w-0 flex-1 text-sm font-extrabold text-ink">{m.name}</p>
                  <span className="text-xs text-muted-foreground">{toFa(m.productsCount)} محصول</span>
                  <Button tour={i === 0 ? "material-edit" : undefined} variant="ghost" size="icon-sm" aria-label={`ویرایش ${m.name}`} onClick={() => setEditing({ kind: "material", row: m })}>
                    <Pencil />
                  </Button>
                  <DeleteButton
                    tour={i === 0 ? "material-delete" : undefined}
                    action={() => deleteMaterialAction(m.id)}
                    title={`حذف جنس «${m.name}»؟`}
                    description={m.productsCount ? `جنس از ${toFa(m.productsCount)} محصول برداشته می‌شود.` : undefined}
                    className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                    <span className="sr-only">حذف {m.name}</span>
                  </DeleteButton>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <AttributeDialog
        key={editing ? `${editing.kind}-${editing.row?.id ?? "new"}` : "none"}
        editing={editing}
        nextOrder={editing?.kind === "color" ? colors.length : materials.length}
        onClose={() => setEditing(null)}
      />
    </>
  );
}

function AttributeDialog({ editing, onClose, nextOrder }: { editing: Editing; onClose: () => void; nextOrder: number }) {
  const isColor = editing?.kind === "color";
  const row = editing?.row ?? null;
  const [name, setName] = React.useState(row?.name ?? "");
  const [hex, setHex] = React.useState<string>(row && "hex" in row ? String(row.hex) : "#f4502c");
  const [sortOrder, setSortOrder] = React.useState(String(row?.sortOrder ?? nextOrder));
  const { pending, errors, run } = useAction();
  const simpleHex = /^#[0-9a-f]{6}$/i.test(hex);

  return (
    <Modal
      open={!!editing}
      onOpenChange={(o) => !o && onClose()}
      size="sm"
      title={row ? `ویرایش «${row.name}»` : isColor ? "رنگ جدید" : "جنس جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="attribute-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            ذخیره
          </Button>
        </>
      }
    >
      <form
        id="attribute-form"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => (isColor ? saveColorAction({ id: row?.id ?? "", name, hex, sortOrder }) : saveMaterialAction({ id: row?.id ?? "", name, sortOrder })), { onSuccess: onClose });
        }}
      >
        <Field tour={isColor ? "color-name" : "material-name"} label={isColor ? "نام رنگ" : "نام جنس"} required error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} autoFocus aria-invalid={!!errors.name} placeholder={isColor ? "مثلاً مرجانی" : "مثلاً سرامیک"} />
        </Field>
        {isColor && (
          <Field tour="color-hex" label="کد رنگ" required error={errors.hex} hint="کد هگز یا گرادیان CSS، مثل linear-gradient(135deg,#f4502c,#ff9a6c)">
            <div className="flex items-center gap-2">
              <label className="relative size-11 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border" style={{ background: SWATCH_RE.test(hex) ? hex : undefined }}>
                <input type="color" value={simpleHex ? hex : "#f4502c"} onChange={(e) => setHex(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="انتخاب رنگ" />
              </label>
              <Input value={hex} onChange={(e) => setHex(e.target.value)} dir="ltr" maxLength={255} aria-invalid={!!errors.hex} />
            </div>
          </Field>
        )}
        <Field tour={isColor ? "color-order" : "material-order"} label="ترتیب نمایش" error={errors.sortOrder}>
          <Input type="number" min={0} max={100000} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} dir="ltr" className="w-32" />
        </Field>
      </form>
    </Modal>
  );
}
