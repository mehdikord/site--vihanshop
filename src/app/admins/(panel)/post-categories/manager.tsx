"use client";

import * as React from "react";
import Link from "next/link";
import { FolderTree, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteButton, Modal, useAction } from "@/components/admin/controls";
import { SlugField } from "@/components/admin/form-bits";
import { Button, Card, EmptyState, Field, Input, PageHeader, Table, Td, Textarea, Th, Tr } from "@/components/admin/ui";
import { toFa } from "@/lib/format";
import { deletePostCategoryAction, savePostCategoryAction } from "./actions";

type Row = { id: number; name: string; slug: string; description: string; sortOrder: number; postsCount: number };

export function PostCategoriesManager({ rows }: { rows: Row[] }) {
  const [editing, setEditing] = React.useState<Row | "new" | null>(null);
  return (
    <>
      <PageHeader
        tour="postCategories"
        title="دسته‌های وبلاگ"
        description="موضوع‌های وبلاگ؛ در صفحه‌ی وبلاگ به‌عنوان فیلتر نمایش داده می‌شوند."
        actions={
          <Button tour="new-post-category" onClick={() => setEditing("new")}>
            <Plus /> دسته‌بندی جدید
          </Button>
        }
      />
      <Card>
        {rows.length === 0 ? (
          <EmptyState tour="post-categories-list" icon={FolderTree} title="هنوز دسته‌بندی‌ای ساخته نشده" description="برای مرتب کردن مقالات، دسته‌بندی بسازید." />
        ) : (
          <Table>
            <thead data-tour="post-categories-list">
              <tr>
                <Th>نام</Th>
                <Th>توضیحات</Th>
                <Th className="text-center">مقالات</Th>
                <Th className="text-center">ترتیب</Th>
                <Th className="w-24" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <Tr tour={i === 0 ? "post-category-row" : undefined} key={r.id}>
                  <Td tour={i === 0 ? "post-category-name" : undefined}>
                    <button type="button" onClick={() => setEditing(r)} className="font-extrabold text-ink hover:text-coral">
                      {r.name}
                    </button>
                    <p className="text-xs text-muted-foreground" dir="auto">
                      /{r.slug}
                    </p>
                  </Td>
                  <Td className="max-w-sm truncate text-muted-foreground">{r.description || "—"}</Td>
                  <Td tour={i === 0 ? "post-category-count" : undefined} className="text-center">
                    <Link href={`/admins/posts?category=${r.id}`} className="font-bold text-ink hover:text-coral">
                      {toFa(r.postsCount)}
                    </Link>
                  </Td>
                  <Td className="text-center text-muted-foreground">{toFa(r.sortOrder)}</Td>
                  <Td tour={i === 0 ? "post-category-actions" : undefined}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`ویرایش ${r.name}`} onClick={() => setEditing(r)}>
                        <Pencil />
                      </Button>
                      <DeleteButton
                        action={() => deletePostCategoryAction(r.id)}
                        title={`حذف دسته‌بندی «${r.name}»؟`}
                        description={r.postsCount ? `${toFa(r.postsCount)} مقاله‌ی این دسته بدون دسته‌بندی می‌شوند.` : "این عملیات قابل بازگشت نیست."}
                        className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                        <span className="sr-only">حذف {r.name}</span>
                      </DeleteButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
      <CategoryDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} editing={editing} onClose={() => setEditing(null)} nextOrder={rows.length} />
    </>
  );
}

function CategoryDialog({ editing, onClose, nextOrder }: { editing: Row | "new" | null; onClose: () => void; nextOrder: number }) {
  const row = editing && editing !== "new" ? editing : null;
  const [name, setName] = React.useState(row?.name ?? "");
  const [slug, setSlug] = React.useState(row?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(!!row);
  const [description, setDescription] = React.useState(row?.description ?? "");
  const [sortOrder, setSortOrder] = React.useState(String(row?.sortOrder ?? nextOrder));
  const { pending, errors, run } = useAction();

  return (
    <Modal
      open={editing !== null}
      onOpenChange={(o) => !o && onClose()}
      title={row ? `ویرایش «${row.name}»` : "دسته‌بندی جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="post-category-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            ذخیره
          </Button>
        </>
      }
    >
      <form
        id="post-category-form"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => savePostCategoryAction({ id: row?.id ?? "", name, slug: slugTouched ? slug : "", description, sortOrder }), { onSuccess: onClose });
        }}
      >
        <Field tour="post-category-title" label="نام" required error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus />
        </Field>
        <SlugField tour="post-category-slug" source={name} value={slug} onChange={setSlug} touched={slugTouched} onTouched={() => setSlugTouched(true)} error={errors.slug} prefix="/blog?category=" />
        <Field tour="post-category-description" label="توضیحات" error={errors.description}>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
        </Field>
        <Field tour="post-category-order" label="ترتیب نمایش" error={errors.sortOrder}>
          <Input type="number" dir="ltr" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        </Field>
      </form>
    </Modal>
  );
}
