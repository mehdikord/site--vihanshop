"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { ConfirmDialog, Switch, useAction } from "@/components/admin/controls";
import { SeoFields, SlugField } from "@/components/admin/form-bits";
import { GalleryField } from "@/components/admin/media/media-picker";
import { RichEditor } from "@/components/admin/rich-editor";
import { Badge, Button, Card, CardHeader, Field, Input, NativeSelect, PageHeader, Textarea } from "@/components/admin/ui";
import type { MediaRef } from "@/lib/admin-types";
import { finalPrice, formatNumber, fromTehranInput, toEn, toFa } from "@/lib/format";
import { isSampleSku } from "@/lib/sample-product";
import { cn } from "@/lib/utils";
import { deleteProductAction, saveProductAction } from "./actions";

type Option = { id: number; name: string };

export type ProductFormData = {
  id: number | null;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  features: string[];
  specs: { label: string; value: string }[];
  price: number;
  discountPercent: number;
  stock: number;
  categoryId: number | null;
  brandId: number | null;
  colorId: number | null;
  materialId: number | null;
  images: MediaRef[];
  isNew: boolean;
  isBestseller: boolean;
  isDeal: boolean;
  /** "YYYY-MM-DDTHH:mm" in Tehran time */
  dealEndsAt: string;
  status: "draft" | "published";
  metaTitle: string;
  metaDescription: string;
  soldCount: number;
  ratingAvg: number;
  reviewsCount: number;
};

export type ProductFormOptions = {
  categories: Option[];
  brands: Option[];
  colors: (Option & { hex: string })[];
  materials: Option[];
};

const digitsOnly = (v: string) => toEn(v).replace(/[^\d]/g, "");

export function ProductForm({ initial, options }: { initial: ProductFormData; options: ProductFormOptions }) {
  const router = useRouter();
  const [form, setForm] = React.useState(initial);
  const sample = isSampleSku(initial.sku);
  const [slugTouched, setSlugTouched] = React.useState(!!initial.id);
  const [dirty, setDirty] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const save = useAction();
  const remove = useAction();
  const { errors } = save;

  const set = <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    save.clearError(key);
  };

  // warn before leaving with unsaved changes
  React.useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const submit = (status?: "draft" | "published") => {
    const next = status ?? form.status;
    if (status) setForm((f) => ({ ...f, status }));
    save.run(
      () =>
        saveProductAction({
          id: form.id ?? "",
          name: form.name,
          slug: slugTouched ? form.slug : "",
          sku: form.sku,
          shortDescription: form.shortDescription,
          description: form.description,
          features: form.features,
          specs: form.specs,
          price: form.price,
          discountPercent: form.discountPercent,
          stock: form.stock,
          categoryId: form.categoryId ?? "",
          brandId: form.brandId ?? "",
          colorId: form.colorId ?? "",
          materialId: form.materialId ?? "",
          images: form.images.map((i) => i.id),
          isNew: form.isNew,
          isBestseller: form.isBestseller,
          isDeal: form.isDeal,
          dealEndsAt: form.isDeal ? fromTehranInput(form.dealEndsAt) : "",
          status: next,
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
        }),
      {
        onSuccess: (data) => {
          setDirty(false);
          if (!form.id && data?.id) router.replace(`/admins/products/${data.id}`);
        },
      },
    );
  };

  const final = finalPrice(form.price, form.discountPercent);
  const firstError = Object.keys(errors)[0];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
    >
      <PageHeader
        tour={form.id ? undefined : "newProduct"}
        back={{ href: "/admins/products", label: "محصولات" }}
        title={form.id ? form.name || "ویرایش محصول" : "محصول جدید"}
        description={
          form.id ? (
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone={initial.status === "published" ? "success" : "neutral"} dot>
                {initial.status === "published" ? "منتشرشده" : "پیش‌نویس"}
              </Badge>
              <span>
                {toFa(form.soldCount)} فروش · امتیاز {toFa(form.ratingAvg.toFixed(1))} از {toFa(form.reviewsCount)} نظر
              </span>
            </span>
          ) : (
            "اطلاعات، تصاویر، قیمت و موجودی محصول را وارد کنید."
          )
        }
        actions={
          <>
            {form.id && initial.status === "published" && (
              <a
                href={`/products/${initial.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-milk px-4 text-sm font-bold text-ink hover:border-ink/25"
              >
                <ExternalLink className="size-4" /> مشاهده در سایت
              </a>
            )}
            <Button tour="product-save-header" type="submit" disabled={save.pending}>
              {save.pending ? <Loader2 className="animate-spin" /> : <Save />}
              ذخیره
            </Button>
          </>
        }
      />

      {firstError && (
        <div data-tour="product-errors" role="alert" className="mb-5 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-semibold text-destructive">
          {save.errors[firstError]}
          {Object.keys(errors).length > 1 && ` (و ${toFa(Object.keys(errors).length - 1)} خطای دیگر)`}
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        {/* main column */}
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="اطلاعات اصلی" />
            <div className="space-y-4 p-5">
              <Field tour="product-name" label="نام محصول" required error={errors.name}>
                <Input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={200} aria-invalid={!!errors.name} placeholder="مثلاً ماگ سرامیکی دست‌ساز رُز" />
              </Field>
              <SlugField
                tour="product-slug"
                source={form.name}
                value={form.slug}
                onChange={(v) => set("slug", v)}
                touched={slugTouched}
                onTouched={() => setSlugTouched(true)}
                error={errors.slug}
                prefix="/products/"
              />
              <Field tour="product-short" label="توضیح کوتاه" hint="زیر نام محصول و در نتایج جستجو نمایش داده می‌شود." error={errors.shortDescription}>
                <Textarea value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} maxLength={500} className="min-h-20" />
              </Field>
              <Field tour="product-description" label="معرفی کامل محصول" error={errors.description}>
                <RichEditor value={form.description} onChange={(v) => set("description", v)} placeholder="داستان محصول، کاربردها، جنس و نکات نگهداری را بنویسید…" />
              </Field>
            </div>
          </Card>

          <Card tour="product-images">
            <CardHeader title="تصاویر" description="اولین تصویر، تصویر اصلی محصول است؛ برای تغییر ترتیب، تصاویر را بکشید." />
            <div className="p-5">
              <GalleryField value={form.images} onChange={(v) => set("images", v)} invalid={!!errors.images} />
              {errors.images && <p className="mt-2 text-xs font-semibold text-destructive">{errors.images}</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title="قیمت و موجودی" />
            <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <Field tour="product-price" label="قیمت (تومان)" required error={errors.price} className="lg:col-span-2">
                <Input
                  inputMode="numeric"
                  dir="ltr"
                  value={form.price ? form.price.toLocaleString("en-US") : ""}
                  onChange={(e) => set("price", Math.min(2_000_000_000, Number(digitsOnly(e.target.value)) || 0))}
                  aria-invalid={!!errors.price}
                  placeholder="0"
                />
              </Field>
              <Field tour="product-discount" label="درصد تخفیف" error={errors.discountPercent}>
                <Input
                  inputMode="numeric"
                  dir="ltr"
                  value={form.discountPercent || ""}
                  onChange={(e) => set("discountPercent", Math.min(99, Number(digitsOnly(e.target.value)) || 0))}
                  aria-invalid={!!errors.discountPercent}
                  placeholder="0"
                />
              </Field>
              <Field tour="product-stock" label="موجودی انبار" required error={errors.stock}>
                <Input
                  inputMode="numeric"
                  dir="ltr"
                  value={String(form.stock)} disabled={sample}
                  onChange={(e) => set("stock", Math.min(1_000_000, Number(digitsOnly(e.target.value)) || 0))}
                  aria-invalid={!!errors.stock}
                />
              </Field>
              <div data-tour="product-final" className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl bg-cream/70 px-4 py-3 text-sm sm:col-span-2 lg:col-span-4">
                <span className="text-muted-foreground">قیمت نهایی:</span>
                <b className="text-lg font-black text-ink">{formatNumber(final)} تومان</b>
                {form.discountPercent > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {formatNumber(form.price - final)} تومان تخفیف (گرد شده به هزار تومان)
                  </span>
                )}
              </div>
              <Field tour="product-sku" label="کد کالا (SKU)" hint="خالی بگذارید تا خودکار ساخته شود" error={errors.sku} className="sm:col-span-2">
                <Input dir="ltr" value={form.sku} readOnly={sample} onChange={(e) => set("sku", e.target.value.toUpperCase())} maxLength={64} placeholder="VH-0001" />
              </Field>
            </div>
          </Card>

          <Card tour="product-features">
            <CardHeader title="ویژگی‌های برجسته" description="فهرست کوتاهی که کنار دکمه‌ی خرید نمایش داده می‌شود." />
            <div className="p-5">
              <ListEditor
                items={form.features}
                onChange={(v) => set("features", v)}
                max={30}
                placeholder="مثلاً مناسب ماشین ظرفشویی"
                errors={errors}
                errorKey="features"
              />
            </div>
          </Card>

          <Card tour="product-specs">
            <CardHeader title="مشخصات فنی" description="ابعاد، وزن، جنس و… در تب «مشخصات» صفحه محصول." />
            <div className="p-5">
              <SpecsEditor items={form.specs} onChange={(v) => set("specs", v)} errors={errors} />
            </div>
          </Card>

          <SeoFields
            tour="seo"
            title={form.metaTitle}
            description={form.metaDescription}
            onTitle={(v) => set("metaTitle", v)}
            onDescription={(v) => set("metaDescription", v)}
            fallbackTitle={form.name}
            fallbackDescription={form.shortDescription}
            url={`/products/${slugTouched ? form.slug : form.name}`}
            errors={errors}
          />
        </div>

        {/* side column */}
        <div className="space-y-6 xl:sticky xl:top-20">
          <Card>
            <CardHeader title="انتشار" />
            <div className="space-y-4 p-5">
              {sample && <p className="rounded-xl bg-coral-soft p-3 text-xs leading-6 text-coral-dark">محصول نمونه است و قابل خرید نیست. برای مخفی کردن آن وضعیت را به پیش‌نویس تغییر دهید.</p>}
              {!sample && form.status === "draft" && (!form.images.length || final <= 0 || !form.stock) && (
                <p className="rounded-xl bg-coral-soft p-3 text-xs leading-6 text-coral-dark">
                  برای آماده‌سازی فروش: {[!form.images.length && "تصویر اصلی", final <= 0 && "قیمت نهایی", !form.stock && "موجودی"].filter(Boolean).join("، ")} را تکمیل کنید.
                  {!form.stock && " محصول بدون موجودی قابل خرید نیست."}
                </p>
              )}
              <Field tour="product-status" label="وضعیت">
                <NativeSelect value={form.status} onChange={(e) => set("status", e.target.value as ProductFormData["status"])}>
                  <option value="published">منتشرشده — در فروشگاه نمایش داده می‌شود</option>
                  <option value="draft">پیش‌نویس — مخفی از فروشگاه</option>
                </NativeSelect>
              </Field>
              <div data-tour="product-save" className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={save.pending}>
                  {save.pending ? <Loader2 className="animate-spin" /> : <Save />}
                  ذخیره
                </Button>
                {form.status === "draft" && (
                  <Button tour="product-publish" variant="dark" disabled={save.pending} onClick={() => submit("published")}>
                    ذخیره و انتشار
                  </Button>
                )}
              </div>
              {dirty && <p className="text-center text-xs font-semibold text-amber-700">تغییرات ذخیره نشده دارید</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title="دسته‌بندی و ویژگی‌ها" />
            <div className="space-y-4 p-5">
              <Field tour="product-category" label="دسته‌بندی" required error={errors.categoryId}>
                <NativeSelect value={form.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)} aria-invalid={!!errors.categoryId}>
                  <option value="">انتخاب کنید…</option>
                  {options.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field tour="product-brand" label="برند" error={errors.brandId} action={<ManageLink href="/admins/brands" />}>
                <NativeSelect value={form.brandId ?? ""} onChange={(e) => set("brandId", e.target.value ? Number(e.target.value) : null)}>
                  <option value="">بدون برند</option>
                  {options.brands.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field tour="product-color" label="رنگ" error={errors.colorId} action={<ManageLink href="/admins/attributes" />}>
                <div className="flex items-center gap-2">
                  <span className="size-9 shrink-0 rounded-full border border-black/10" style={{ background: options.colors.find((c) => c.id === form.colorId)?.hex ?? "transparent" }} />
                  <NativeSelect value={form.colorId ?? ""} onChange={(e) => set("colorId", e.target.value ? Number(e.target.value) : null)}>
                    <option value="">بدون رنگ</option>
                    {options.colors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              </Field>
              <Field tour="product-material" label="جنس" error={errors.materialId} action={<ManageLink href="/admins/attributes" />}>
                <NativeSelect value={form.materialId ?? ""} onChange={(e) => set("materialId", e.target.value ? Number(e.target.value) : null)}>
                  <option value="">بدون جنس</option>
                  {options.materials.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title="برچسب‌ها و پیشنهاد ویژه" />
            <div className="space-y-4 p-5">
              <Switch tour="product-new" checked={form.isNew} onChange={(v) => set("isNew", v)} label="محصول جدید" description="در بخش «تازه‌ها» صفحه اصلی" />
              <Switch tour="product-bestseller" checked={form.isBestseller} onChange={(v) => set("isBestseller", v)} label="پرفروش" description="در بخش «پرفروش‌ها» صفحه اصلی" />
              <Switch tour="product-deal" checked={form.isDeal} onChange={(v) => set("isDeal", v)} label="پیشنهاد شگفت‌انگیز" description="با زمان‌سنج در بخش شگفت‌انگیزها" />
              {form.isDeal && (
                <Field tour="product-deadline" label="پایان پیشنهاد (به وقت تهران)" hint="خالی = بدون محدودیت زمانی" error={errors.dealEndsAt}>
                  <Input type="datetime-local" dir="ltr" value={form.dealEndsAt} onChange={(e) => set("dealEndsAt", e.target.value)} />
                </Field>
              )}
            </div>
          </Card>

          {form.id && (
            <Card className="border-destructive/20">
              <div className="flex items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-extrabold text-ink">حذف محصول</p>
                  <p className="text-xs text-muted-foreground">سفارش‌های قبلی حفظ می‌شوند.</p>
                </div>
                <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                  <Trash2 /> حذف
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`حذف «${initial.name}»؟`}
        description="محصول و نظراتش حذف می‌شوند؛ فایل‌های تصاویر در رسانه باقی می‌مانند."
        pending={remove.pending}
        onConfirm={() =>
          remove.run(() => {
            setDirty(false);
            return deleteProductAction(form.id!, "list");
          })
        }
      />
    </form>
  );
}

function ManageLink({ href }: { href: string }) {
  return (
    <Link href={href} target="_blank" className="text-[0.7rem] font-bold text-coral hover:underline">
      مدیریت
    </Link>
  );
}

function ListEditor({
  items,
  onChange,
  max,
  placeholder,
  errors,
  errorKey,
}: {
  items: string[];
  onChange: (v: string[]) => void;
  max: number;
  placeholder: string;
  errors: Record<string, string>;
  errorKey: string;
}) {
  const [draft, setDraft] = React.useState("");
  const add = () => {
    const v = draft.trim();
    if (!v || items.length >= max) return;
    onChange([...items, v]);
    setDraft("");
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} data-tour={i === 0 ? "product-feature-row" : undefined} className="flex items-center gap-1.5">
          <Input value={item} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} maxLength={200} className="h-10" aria-invalid={!!errors[`${errorKey}.${i}`]} />
          <Button variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="بالا">
            <ArrowUp />
          </Button>
          <Button variant="ghost" size="icon-sm" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="پایین">
            <ArrowDown />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="حذف" className="hover:text-destructive">
            <X />
          </Button>
        </div>
      ))}
      {items.length < max && (
        <div className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            maxLength={200}
            placeholder={placeholder}
            className="h-10"
          />
          <Button variant="soft" onClick={add} disabled={!draft.trim()}>
            <Plus /> افزودن
          </Button>
        </div>
      )}
      {errors[errorKey] && <p className="text-xs font-semibold text-destructive">{errors[errorKey]}</p>}
    </div>
  );
}

function SpecsEditor({ items, onChange, errors }: { items: { label: string; value: string }[]; onChange: (v: { label: string; value: string }[]) => void; errors: Record<string, string> }) {
  const update = (i: number, patch: Partial<{ label: string; value: string }>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-2">
      {items.length > 0 && (
        <div className="hidden grid-cols-[12rem_1fr_auto] gap-2 px-1 text-xs font-bold text-muted-foreground sm:grid">
          <span>عنوان</span>
          <span>مقدار</span>
          <span className="w-[6.5rem]" />
        </div>
      )}
      {items.map((s, i) => (
        <div key={i} data-tour={i === 0 ? "product-spec-row" : undefined} className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[12rem_1fr_auto]">
          <Input value={s.label} onChange={(e) => update(i, { label: e.target.value })} maxLength={60} placeholder="مثلاً ابعاد" className="h-10" />
          <Input value={s.value} onChange={(e) => update(i, { value: e.target.value })} maxLength={200} placeholder="مثلاً ۱۲ × ۸ سانتی‌متر" className="h-10" />
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={i === 0}
              aria-label="بالا"
              onClick={() => {
                const n = [...items];
                [n[i - 1], n[i]] = [n[i], n[i - 1]];
                onChange(n);
              }}
            >
              <ArrowUp />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={i === items.length - 1}
              aria-label="پایین"
              onClick={() => {
                const n = [...items];
                [n[i + 1], n[i]] = [n[i], n[i + 1]];
                onChange(n);
              }}
            >
              <ArrowDown />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="حذف" className="hover:text-destructive" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <X />
            </Button>
          </div>
        </div>
      ))}
      {items.length < 40 && (
        <Button variant="soft" size="sm" onClick={() => onChange([...items, { label: "", value: "" }])}>
          <Plus /> افزودن مشخصه
        </Button>
      )}
      {errors.specs && <p className="text-xs font-semibold text-destructive">{errors.specs}</p>}
      <p className={cn("text-xs text-muted-foreground", !items.length && "hidden")}>ردیف‌هایی که عنوان یا مقدارشان خالی باشد ذخیره نمی‌شوند.</p>
    </div>
  );
}
