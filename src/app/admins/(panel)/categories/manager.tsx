"use client";

import * as React from "react";
import { FolderTree, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteButton, Modal, SearchBox, Switch, TabFilter, useAction } from "@/components/admin/controls";
import { SeoFields, SlugField } from "@/components/admin/form-bits";
import { ImageField } from "@/components/admin/media/media-picker";
import { Badge, Button, Card, EmptyState, Field, Input, NativeSelect, PageHeader, Table, Td, Th, Thumb, Tr } from "@/components/admin/ui";
import type { MediaRef } from "@/lib/admin-types";
import { toFa } from "@/lib/format";
import { TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { deleteCategoryAction, saveCategoryAction, toggleCategoryAction } from "./actions";

import type { CategoryOption } from "./tree";

export type CategoryRow = CategoryOption & {
  slug: string;
  tagline: string;
  tone: string;
  image: MediaRef | null;
  parentId: number | null;
  parentName: string | null;
  sortOrder: number;
  isActive: boolean;
  metaTitle: string;
  metaDescription: string;
  productsCount: number;
};

export function CategoriesManager({ rows, parents }: { rows: CategoryRow[]; parents: CategoryOption[] }) {
  const [editing, setEditing] = React.useState<CategoryRow | "new" | null>(null);
  const toggle = useAction();

  return (
    <>
      <PageHeader tour="categories"
        title="دسته‌بندی‌ها"
        description="دسته‌بندی‌های محصولات فروشگاه؛ ترتیب، تصویر و وضعیت نمایش را مدیریت کنید."
        actions={
          <Button tour="new-category" onClick={() => setEditing("new")}>
            <Plus /> دسته‌بندی جدید
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-4">
          <TabFilter tour="category-filter"
            param="status"
            options={[
              { value: "", label: "همه" },
              { value: "active", label: "فعال" },
              { value: "inactive", label: "غیرفعال" },
            ]}
          />
          <SearchBox tour="category-search" placeholder="جستجوی نام یا نامک…" />
        </div>

        {rows.length === 0 ? (
          <EmptyState tour="category-list"
            icon={FolderTree}
            title="دسته‌بندی‌ای پیدا نشد"
            description="اولین دسته‌بندی را بسازید تا محصولات را در آن قرار دهید."
            action={
              <Button onClick={() => setEditing("new")}>
                <Plus /> دسته‌بندی جدید
              </Button>
            }
          />
        ) : (
          <Table>
            <thead data-tour="category-list">
              <tr>
                <Th>دسته‌بندی</Th>
                <Th>والد</Th>
                <Th className="text-center">محصولات</Th>
                <Th className="text-center">ترتیب</Th>
                <Th>نمایش در سایت</Th>
                <Th className="w-24" />
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <Tr tour={i === 0 ? "category-row" : undefined} key={c.id} className={cn(c.depth === 0 && "bg-coral-soft/35")}>
                  <Td>
                    <div className="relative flex items-center gap-3" style={{ paddingInlineStart: `${c.depth * 2}rem` }}>
                      {c.depth > 0 && (
                        <span aria-hidden="true" className="absolute top-0 h-1/2 w-4 rounded-es-md border-s-2 border-b-2 border-coral/40" style={{ insetInlineStart: `${c.depth * 2 - 1.5}rem` }} />
                      )}
                      <Thumb src={c.image?.url} className={cn(!c.image && c.tone, c.depth > 0 && "size-9")} />
                      <div className="min-w-0">
                        <button type="button" onClick={() => setEditing(c)} className={cn("whitespace-nowrap text-ink hover:text-coral", c.depth ? "font-semibold" : "font-extrabold")}>
                          {c.name}
                        </button>
                        <p className="truncate text-xs text-muted-foreground" dir="auto">
                          /{c.slug}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td className="text-muted-foreground">{c.parentName ?? "—"}</Td>
                  <Td tour={i === 0 ? "category-products" : undefined} className="text-center">
                    <a href={`/admins/products?category=${c.id}`} className="font-bold text-ink hover:text-coral">
                      {toFa(c.productsCount)}
                    </a>
                  </Td>
                  <Td className="text-center text-muted-foreground">{toFa(c.sortOrder)}</Td>
                  <Td tour={i === 0 ? "category-status" : undefined}>
                    <div className="flex items-center gap-2">
                      <Switch checked={c.isActive} disabled={toggle.pending} onChange={(v) => toggle.run(() => toggleCategoryAction(c.id, v))} />
                      <Badge tone={c.isActive ? "success" : "neutral"}>{c.isActive ? "فعال" : "غیرفعال"}</Badge>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "category-actions" : undefined}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`ویرایش ${c.name}`} onClick={() => setEditing(c)}>
                        <Pencil />
                      </Button>
                      <DeleteButton
                        action={() => deleteCategoryAction(c.id)}
                        title={`حذف دسته‌بندی «${c.name}»؟`}
                        description={c.productsCount ? "این دسته‌بندی محصول دارد و تا زمان انتقال محصولات قابل حذف نیست." : "این عملیات قابل بازگشت نیست."}
                        className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                        <span className="sr-only">حذف {c.name}</span>
                      </DeleteButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <CategoryDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} editing={editing} parents={parents} onClose={() => setEditing(null)} nextOrder={rows.length} />
    </>
  );
}

function CategoryDialog({
  editing,
  parents,
  onClose,
  nextOrder,
}: {
  editing: CategoryRow | "new" | null;
  parents: CategoryOption[];
  onClose: () => void;
  nextOrder: number;
}) {
  const row = editing && editing !== "new" ? editing : null;
  const [name, setName] = React.useState(row?.name ?? "");
  const [slug, setSlug] = React.useState(row?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(!!row);
  const [tagline, setTagline] = React.useState(row?.tagline ?? "");
  const [tone, setTone] = React.useState<string>(row?.tone ?? TONES[0].value);
  const [image, setImage] = React.useState<MediaRef | null>(row?.image ?? null);
  const [parentId, setParentId] = React.useState(row?.parentId ? String(row.parentId) : "");
  const [sortOrder, setSortOrder] = React.useState(String(row?.sortOrder ?? nextOrder));
  const [isActive, setIsActive] = React.useState(row?.isActive ?? true);
  const [metaTitle, setMetaTitle] = React.useState(row?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = React.useState(row?.metaDescription ?? "");
  const { pending, errors, run } = useAction();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () =>
        saveCategoryAction({
          id: row?.id ?? "",
          name,
          slug: slugTouched ? slug : "",
          tagline,
          tone: (TONES.find((t) => t.value === tone) ?? TONES[0]).value,
          imageId: image?.id ?? "",
          parentId,
          sortOrder,
          isActive,
          metaTitle,
          metaDescription,
        }),
      { onSuccess: onClose },
    );
  };

  return (
    <Modal
      open={editing !== null}
      onOpenChange={(o) => !o && onClose()}
      size="lg"
      title={row ? `ویرایش «${row.name}»` : "دسته‌بندی جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="category-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {row ? "ذخیره تغییرات" : "ساخت دسته‌بندی"}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} className="grid gap-5 md:grid-cols-[1fr_15rem]">
        <div className="space-y-4">
          <Field tour="category-name" label="نام دسته‌بندی" required error={errors.name}>
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus aria-invalid={!!errors.name} placeholder="مثلاً ماگ و فنجان" />
          </Field>
          <SlugField tour="category-slug" source={name} value={slug} onChange={setSlug} touched={slugTouched} onTouched={() => setSlugTouched(true)} error={errors.slug} prefix="/products?category=" />
          <Field tour="category-tagline" label="شعار کوتاه" hint="زیر عنوان دسته‌بندی در صفحه محصولات نمایش داده می‌شود." error={errors.tagline}>
            <Input value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={255} placeholder="مثلاً برای قهوه‌ی صبح و چای عصر" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field tour="category-parent" label="دسته‌ی والد" error={errors.parentId}>
              <NativeSelect value={parentId} onChange={(e) => setParentId(e.target.value)}>
                <option value="">بدون والد</option>
                {parents
                  .filter((p) => p.id !== row?.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {"— ".repeat(p.depth)}{p.name}
                    </option>
                  ))}
              </NativeSelect>
            </Field>
            <Field tour="category-order" label="ترتیب نمایش" hint="عدد کمتر، نمایش زودتر" error={errors.sortOrder}>
              <Input type="number" min={0} max={100000} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} dir="ltr" />
            </Field>
          </div>
          <SeoFields tour="seo"
            title={metaTitle}
            description={metaDescription}
            onTitle={setMetaTitle}
            onDescription={setMetaDescription}
            fallbackTitle={name}
            fallbackDescription={tagline}
            url={`/products?category=${slugTouched ? slug : name}`}
            errors={errors}
          />
        </div>

        <div className="space-y-4">
          <Field tour="category-image" label="تصویر دسته‌بندی" error={errors.imageId}>
            <ImageField value={image} onChange={setImage} aspect="aspect-square" />
          </Field>
          <Field tour="category-tone" label="رنگ پس‌زمینه کارت">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="رنگ پس‌زمینه">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={tone === t.value}
                  title={t.label}
                  onClick={() => setTone(t.value)}
                  className={cn("size-9 rounded-full border border-black/10 transition", tone === t.value && "ring-2 ring-coral ring-offset-2")}
                  style={{ background: t.swatch }}
                >
                  <span className="sr-only">{t.label}</span>
                </button>
              ))}
            </div>
          </Field>
          <Switch tour="category-active" checked={isActive} onChange={setIsActive} label="نمایش در سایت" description="دسته‌ی غیرفعال و محصولاتش در فروشگاه نمایش داده نمی‌شوند." />
        </div>
      </form>
    </Modal>
  );
}
