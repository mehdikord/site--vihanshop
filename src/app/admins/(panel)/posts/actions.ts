"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { sanitizeRichText } from "@/lib/server/html";
import { slugify } from "@/lib/slug";
import { zOptionalId, zOptionalText, zRequired, zSlug } from "@/lib/validation";

const schema = z.object({
  id: zOptionalId,
  title: zRequired(200, "عنوان"),
  slug: z.union([zSlug.max(220, "نامک حداکثر ۲۲۰ کاراکتر است"), z.literal("")]).optional(),
  excerpt: zOptionalText(500, "خلاصه"),
  content: z.string().max(4_000_000, "متن مقاله بیش از حد طولانی است").optional().default(""),
  postCategoryId: zOptionalId,
  coverId: zOptionalId,
  status: z.enum(["draft", "published"]),
  publishedAt: z.union([z.iso.datetime({ offset: true }), z.literal(""), z.null()]).optional(),
  metaTitle: zOptionalText(255, "عنوان سئو"),
  metaDescription: zOptionalText(500, "توضیحات سئو"),
});

export type PostInput = z.input<typeof schema>;

export async function savePostAction(input: PostInput) {
  return adminAction<{ id: number }>(async (admin) => {
    const v = validate(schema, input);
    if ("error" in v) return v.error;
    const d = v.data;

    const slug = d.slug || slugify(d.title, 220);
    if (!slug) return fail("نامک معتبر نیست", { slug: "نامک را وارد کنید" });

    if (d.coverId && !(await db.media.count({ where: { id: BigInt(d.coverId), type: "image" } })))
      return fail("تصویر کاور پیدا نشد؛ دوباره انتخاب کنید", { coverId: "تصویر نامعتبر" });
    if (d.postCategoryId && !(await db.postCategory.count({ where: { id: BigInt(d.postCategoryId) } })))
      return fail("دسته‌بندی انتخاب‌شده پیدا نشد", { postCategoryId: "دسته‌بندی نامعتبر" });

    const content = sanitizeRichText(d.content);
    if (d.status === "published" && !content.replace(/<[^>]*>/g, "").trim() && !/<(img|video|iframe)/.test(content))
      return fail("برای انتشار، متن مقاله را بنویسید", { content: "متن مقاله خالی است" });

    // a published post without a date goes live now; a future date schedules it
    const existing = d.id ? await db.post.findUnique({ where: { id: BigInt(d.id) }, select: { publishedAt: true } }) : null;
    if (d.id && !existing) return fail("مقاله پیدا نشد؛ ممکن است حذف شده باشد");
    const publishedAt = d.publishedAt ? new Date(d.publishedAt) : d.status === "published" ? (existing?.publishedAt ?? new Date()) : null;

    const data = {
      title: d.title,
      slug,
      excerpt: d.excerpt,
      content,
      postCategoryId: d.postCategoryId ? BigInt(d.postCategoryId) : null,
      coverId: d.coverId ? BigInt(d.coverId) : null,
      status: d.status,
      publishedAt,
      metaTitle: d.metaTitle,
      metaDescription: d.metaDescription,
    };

    const post = d.id
      ? await db.post.update({ where: { id: BigInt(d.id) }, data, select: { id: true } })
      : await db.post.create({ data: { ...data, authorId: BigInt(admin.id) }, select: { id: true } });

    invalidate("blog");
    return ok(d.status === "published" ? "مقاله ذخیره و منتشر شد" : "پیش‌نویس ذخیره شد", { id: Number(post.id) });
  });
}

export async function deletePostAction(id: number, redirectTo?: string) {
  const result = await adminAction(async () => {
    await db.post.delete({ where: { id: BigInt(id) } });
    invalidate("blog");
    return ok("مقاله حذف شد");
  });
  if (result.ok && redirectTo === "list") redirect("/admins/posts");
  return result;
}
