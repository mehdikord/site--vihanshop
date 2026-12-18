"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Save, Trash2 } from "lucide-react";
import { ConfirmDialog, useAction } from "@/components/admin/controls";
import { SeoFields, SlugField } from "@/components/admin/form-bits";
import { ImageField } from "@/components/admin/media/media-picker";
import { RichEditor } from "@/components/admin/rich-editor";
import { Badge, Button, Card, CardHeader, Field, Input, NativeSelect, PageHeader, Textarea } from "@/components/admin/ui";
import type { MediaRef } from "@/lib/admin-types";
import { fromTehranInput, toFa } from "@/lib/format";
import { deletePostAction, savePostAction } from "./actions";

export type PostFormData = {
  id: number | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  postCategoryId: number | null;
  cover: MediaRef | null;
  status: "draft" | "published";
  /** "YYYY-MM-DDTHH:mm" in Tehran time */
  publishedAt: string;
  metaTitle: string;
  metaDescription: string;
  author: string | null;
  viewsCount: number;
};

export function PostForm({ initial, categories }: { initial: PostFormData; categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const [form, setForm] = React.useState(initial);
  const [slugTouched, setSlugTouched] = React.useState(!!initial.id);
  const [dirty, setDirty] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const save = useAction();
  const remove = useAction();
  const { errors } = save;

  const set = <K extends keyof PostFormData>(key: K, value: PostFormData[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    save.clearError(key);
  };

  React.useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const submit = (status?: PostFormData["status"]) => {
    const next = status ?? form.status;
    if (status) setForm((f) => ({ ...f, status }));
    save.run(
      () =>
        savePostAction({
          id: form.id ?? "",
          title: form.title,
          slug: slugTouched ? form.slug : "",
          excerpt: form.excerpt,
          content: form.content,
          postCategoryId: form.postCategoryId ?? "",
          coverId: form.cover?.id ?? "",
          status: next,
          publishedAt: fromTehranInput(form.publishedAt),
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
        }),
      {
        onSuccess: (data) => {
          setDirty(false);
          if (!form.id && data?.id) router.replace(`/admins/posts/${data.id}`);
        },
      },
    );
  };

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
        tour={form.id ? undefined : "newPost"}
        back={{ href: "/admins/posts", label: "مقالات" }}
        title={form.id ? form.title || "ویرایش مقاله" : "مقاله جدید"}
        description={
          form.id ? (
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone={initial.status === "published" ? "success" : "neutral"} dot>
                {initial.status === "published" ? "منتشرشده" : "پیش‌نویس"}
              </Badge>
              <span>
                {initial.author && `نویسنده: ${initial.author} · `}
                {toFa(initial.viewsCount)} بازدید
              </span>
            </span>
          ) : (
            "عنوان، تصویر کاور و متن مقاله را وارد کنید."
          )
        }
        actions={
          <>
            {form.id && initial.status === "published" && (
              <a
                href={`/blog/${initial.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-milk px-4 text-sm font-bold text-ink hover:border-ink/25"
              >
                <ExternalLink className="size-4" /> مشاهده در سایت
              </a>
            )}
            <Button tour="post-save-header" type="submit" disabled={save.pending}>
              {save.pending ? <Loader2 className="animate-spin" /> : <Save />}
              ذخیره
            </Button>
          </>
        }
      />

      {firstError && (
        <div role="alert" className="mb-5 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-semibold text-destructive">
          {errors[firstError]}
          {Object.keys(errors).length > 1 && ` (و ${toFa(Object.keys(errors).length - 1)} خطای دیگر)`}
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="space-y-4 p-5">
              <Field tour="post-title" label="عنوان مقاله" required error={errors.title}>
                <Input
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  maxLength={200}
                  aria-invalid={!!errors.title}
                  className="h-12 text-lg font-extrabold"
                  placeholder="مثلاً ۵ نکته برای نگهداری ظروف سرامیکی"
                />
              </Field>
              <SlugField tour="post-slug" source={form.title} value={form.slug} onChange={(v) => set("slug", v)} touched={slugTouched} onTouched={() => setSlugTouched(true)} error={errors.slug} prefix="/blog/" />
              <Field tour="post-content" label="متن مقاله" required error={errors.content}>
                <RichEditor value={form.content} onChange={(v) => set("content", v)} placeholder="بنویسید… برای افزودن تصویر، جدول یا ویدیو از نوار ابزار استفاده کنید." minHeight="28rem" invalid={!!errors.content} />
              </Field>
              <Field tour="post-excerpt" label="خلاصه" hint="در کارت مقاله و نتایج جستجو؛ اگر خالی باشد از ابتدای متن ساخته می‌شود." error={errors.excerpt}>
                <Textarea value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} maxLength={500} className="min-h-20" />
              </Field>
            </div>
          </Card>

          <SeoFields
            tour="seo"
            title={form.metaTitle}
            description={form.metaDescription}
            onTitle={(v) => set("metaTitle", v)}
            onDescription={(v) => set("metaDescription", v)}
            fallbackTitle={form.title}
            fallbackDescription={form.excerpt}
            url={`/blog/${slugTouched ? form.slug : form.title}`}
            errors={errors}
          />
        </div>

        <div className="space-y-6 xl:sticky xl:top-20">
          <Card>
            <CardHeader title="انتشار" />
            <div className="space-y-4 p-5">
              <Field tour="post-visibility" label="وضعیت">
                <NativeSelect value={form.status} onChange={(e) => set("status", e.target.value as PostFormData["status"])}>
                  <option value="published">منتشرشده</option>
                  <option value="draft">پیش‌نویس — مخفی از سایت</option>
                </NativeSelect>
              </Field>
              <Field tour="post-date" label="تاریخ انتشار (به وقت تهران)" hint="خالی = همین حالا. تاریخ آینده، مقاله را زمان‌بندی می‌کند." error={errors.publishedAt}>
                <Input type="datetime-local" dir="ltr" value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
              </Field>
              <div className="flex gap-2">
                <Button tour="post-save" type="submit" className="flex-1" disabled={save.pending}>
                  {save.pending ? <Loader2 className="animate-spin" /> : <Save />}
                  ذخیره
                </Button>
                {form.status === "draft" && (
                  <Button tour="post-publish" variant="dark" disabled={save.pending} onClick={() => submit("published")}>
                    ذخیره و انتشار
                  </Button>
                )}
              </div>
              {dirty && <p className="text-center text-xs font-semibold text-amber-700">تغییرات ذخیره نشده دارید</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title="کاور و دسته‌بندی" />
            <div className="space-y-4 p-5">
              <Field tour="post-cover" label="تصویر کاور" error={errors.coverId}>
                <ImageField value={form.cover} onChange={(v) => set("cover", v)} aspect="aspect-[16/10]" invalid={!!errors.coverId} />
              </Field>
              <Field tour="post-category" label="دسته‌بندی" error={errors.postCategoryId}>
                <NativeSelect value={form.postCategoryId ?? ""} onChange={(e) => set("postCategoryId", e.target.value ? Number(e.target.value) : null)}>
                  <option value="">بدون دسته‌بندی</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
          </Card>

          {form.id && (
            <Card className="border-destructive/20">
              <div className="flex items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-extrabold text-ink">حذف مقاله</p>
                  <p className="text-xs text-muted-foreground">تصاویر در بخش رسانه باقی می‌مانند.</p>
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
        title={`حذف «${initial.title}»؟`}
        pending={remove.pending}
        onConfirm={() =>
          remove.run(() => {
            setDirty(false);
            return deletePostAction(form.id!, "list");
          })
        }
      />
    </form>
  );
}
