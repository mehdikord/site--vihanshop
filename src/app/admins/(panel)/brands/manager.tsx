"use client";

import * as React from "react";
import { Award, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteButton, Modal, SearchBox, Switch, useAction } from "@/components/admin/controls";
import { SlugField } from "@/components/admin/form-bits";
import { ImageField } from "@/components/admin/media/media-picker";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Table, Td, Textarea, Th, Thumb, Tr } from "@/components/admin/ui";
import type { MediaRef } from "@/lib/admin-types";
import { toFa } from "@/lib/format";
import { deleteBrandAction, saveBrandAction, toggleBrandAction } from "./actions";

export type BrandRow = {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo: MediaRef | null;
  sortOrder: number;
  isActive: boolean;
  productsCount: number;
};

export function BrandsManager({ rows }: { rows: BrandRow[] }) {
  const [editing, setEditing] = React.useState<BrandRow | "new" | null>(null);
  const toggle = useAction();

  return (
    <>
      <PageHeader tour="brands"
        title="برندها"
        description="برند سازنده‌ی محصولات؛ در صفحه‌ی هر محصول نمایش داده می‌شود."
        actions={
          <Button tour="new-brand" onClick={() => setEditing("new")}>
            <Plus /> برند جدید
          </Button>
        }
      />
      <Card>
        <div className="flex justify-end border-b border-border/70 p-4">
          <SearchBox tour="brand-search" placeholder="جستجوی برند…" />
        </div>
        {rows.length === 0 ? (
          <EmptyState tour="brand-list" icon={Award} title="هنوز برندی ثبت نشده" description="برندها اختیاری هستند؛ در صورت نیاز اولین برند را اضافه کنید." />
        ) : (
          <Table>
            <thead data-tour="brand-list">
              <tr>
                <Th>برند</Th>
                <Th className="text-center">محصولات</Th>
                <Th className="text-center">ترتیب</Th>
                <Th>وضعیت</Th>
                <Th className="w-24" />
              </tr>
            </thead>
            <tbody>
              {rows.map((b, i) => (
                <Tr tour={i === 0 ? "brand-row" : undefined} key={b.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Thumb src={b.logo?.url} />
                      <div className="min-w-0">
                        <button type="button" onClick={() => setEditing(b)} className="font-extrabold text-ink hover:text-coral">
                          {b.name}
                        </button>
                        <p className="truncate text-xs text-muted-foreground" dir="auto">
                          {b.slug}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "brand-products" : undefined} className="text-center font-bold">{toFa(b.productsCount)}</Td>
                  <Td className="text-center text-muted-foreground">{toFa(b.sortOrder)}</Td>
                  <Td tour={i === 0 ? "brand-status" : undefined}>
                    <div className="flex items-center gap-2">
                      <Switch checked={b.isActive} disabled={toggle.pending} onChange={(v) => toggle.run(() => toggleBrandAction(b.id, v))} />
                      <Badge tone={b.isActive ? "success" : "neutral"}>{b.isActive ? "فعال" : "غیرفعال"}</Badge>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "brand-actions" : undefined}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`ویرایش ${b.name}`} onClick={() => setEditing(b)}>
                        <Pencil />
                      </Button>
                      <DeleteButton
                        action={() => deleteBrandAction(b.id)}
                        title={`حذف برند «${b.name}»؟`}
                        description={b.productsCount ? `برند از ${toFa(b.productsCount)} محصول برداشته می‌شود؛ خود محصولات حذف نمی‌شوند.` : undefined}
                        className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                        <span className="sr-only">حذف {b.name}</span>
                      </DeleteButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
      <BrandDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} editing={editing} onClose={() => setEditing(null)} nextOrder={rows.length} />
    </>
  );
}

function BrandDialog({ editing, onClose, nextOrder }: { editing: BrandRow | "new" | null; onClose: () => void; nextOrder: number }) {
  const row = editing && editing !== "new" ? editing : null;
  const [name, setName] = React.useState(row?.name ?? "");
  const [slug, setSlug] = React.useState(row?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(!!row);
  const [description, setDescription] = React.useState(row?.description ?? "");
  const [logo, setLogo] = React.useState<MediaRef | null>(row?.logo ?? null);
  const [sortOrder, setSortOrder] = React.useState(String(row?.sortOrder ?? nextOrder));
  const [isActive, setIsActive] = React.useState(row?.isActive ?? true);
  const { pending, errors, run } = useAction();

  return (
    <Modal
      open={editing !== null}
      onOpenChange={(o) => !o && onClose()}
      size="lg"
      title={row ? `ویرایش «${row.name}»` : "برند جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="brand-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {row ? "ذخیره تغییرات" : "ساخت برند"}
          </Button>
        </>
      }
    >
      <form
        id="brand-form"
        className="grid gap-5 md:grid-cols-[1fr_13rem]"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveBrandAction({ id: row?.id ?? "", name, slug: slugTouched ? slug : "", description, logoId: logo?.id ?? "", sortOrder, isActive }), { onSuccess: onClose });
        }}
      >
        <div className="space-y-4">
          <Field tour="brand-name" label="نام برند" required error={errors.name}>
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus aria-invalid={!!errors.name} />
          </Field>
          <SlugField tour="brand-slug" source={name} value={slug} onChange={setSlug} touched={slugTouched} onTouched={() => setSlugTouched(true)} error={errors.slug} />
          <Field tour="brand-description" label="توضیحات" error={errors.description}>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} />
          </Field>
          <Field tour="brand-order" label="ترتیب نمایش" error={errors.sortOrder}>
            <Input type="number" min={0} max={100000} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} dir="ltr" className="w-32" />
          </Field>
        </div>
        <div className="space-y-4">
          <Field tour="brand-logo" label="لوگو">
            <ImageField value={logo} onChange={setLogo} aspect="aspect-square" placeholder="انتخاب لوگو" />
          </Field>
          <Switch tour="brand-active" checked={isActive} onChange={setIsActive} label="فعال" description="برند غیرفعال در صفحه محصول نمایش داده نمی‌شود." />
        </div>
      </form>
    </Modal>
  );
}
