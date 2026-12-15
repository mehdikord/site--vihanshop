"use server";

import { z } from "zod";
import type { MediaItem, MediaListing } from "@/lib/admin-types";
import { adminAction, fail, invalidate, ok, validate, type ActionResult } from "@/lib/server/action";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { browseMedia, createFolder, deleteFolder, deleteMedia, folderOptions, mediaUsage, moveMedia, updateMediaDetails } from "@/lib/server/media";
import { zOptionalId, zOptionalText, zRequired } from "@/lib/validation";

const zIds = z.array(z.coerce.number().int().positive()).min(1, "هیچ فایلی انتخاب نشده است").max(200);

const browseSchema = z.object({
  folderId: zOptionalId,
  q: z.string().max(100).optional().default(""),
  type: z.enum(["", "image", "video", "audio", "document"]).optional().default(""),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  sort: z.enum(["newest", "oldest", "name", "size"]).optional().default("newest"),
});

/** Read-only listing used by the media library and the media picker. */
export async function browseMediaAction(input: z.input<typeof browseSchema>): Promise<ActionResult<MediaListing>> {
  await requireAdmin();
  const parsed = browseSchema.safeParse(input);
  if (!parsed.success) return fail("پارامترهای نامعتبر");
  return ok(undefined, await browseMedia(parsed.data));
}

export async function folderOptionsAction() {
  await requireAdmin();
  return folderOptions();
}

export async function mediaUsageAction(id: number) {
  await requireAdmin();
  if (!Number.isInteger(id) || id <= 0) return [];
  return (await mediaUsage(id)) ?? [];
}

const folderSchema = z.object({
  parentId: zOptionalId,
  name: zRequired(100, "نام پوشه"),
  slug: z.string().trim().max(100).optional(),
});

export async function createFolderAction(input: z.input<typeof folderSchema>) {
  return adminAction(async () => {
    const v = validate(folderSchema, input);
    if ("error" in v) return v.error;
    const folder = await createFolder(v.data.parentId, v.data.name, v.data.slug);
    return ok("پوشه ساخته شد", { id: Number(folder.id) });
  });
}

const renameFolderSchema = z.object({ id: z.coerce.number().int().positive(), name: zRequired(100, "نام پوشه") });

/** Renames the display name only — the folder's url (and every file url inside it) stays the same. */
export async function renameFolderAction(input: z.input<typeof renameFolderSchema>) {
  return adminAction(async () => {
    const v = validate(renameFolderSchema, input);
    if ("error" in v) return v.error;
    await db.mediaFolder.update({ where: { id: BigInt(v.data.id) }, data: { name: v.data.name } });
    return ok("نام پوشه به‌روز شد");
  });
}

export async function deleteFolderAction(id: number) {
  return adminAction(async () => {
    if (!Number.isInteger(id) || id <= 0) return fail("شناسه نامعتبر");
    await deleteFolder(id);
    return ok("پوشه حذف شد");
  });
}

const updateSchema = z.object({
  id: z.coerce.number().int().positive(),
  title: zOptionalText(200, "عنوان"),
  alt: zOptionalText(255, "متن جایگزین"),
  fileName: z.string().trim().max(120, "نام فایل طولانی است").optional(),
});

export async function updateMediaAction(input: z.input<typeof updateSchema>): Promise<ActionResult<MediaItem>> {
  return adminAction(async () => {
    const v = validate(updateSchema, input);
    if ("error" in v) return v.error;
    const media = await updateMediaDetails(v.data.id, v.data);
    invalidate("catalog", "blog");
    return ok("اطلاعات فایل ذخیره شد", media);
  });
}

const moveSchema = z.object({ ids: zIds, folderId: zOptionalId });

export async function moveMediaAction(input: z.input<typeof moveSchema>) {
  return adminAction(async () => {
    const v = validate(moveSchema, input);
    if ("error" in v) return v.error;
    const moved = await moveMedia(v.data.ids, v.data.folderId);
    invalidate("catalog", "blog");
    return ok(moved ? `${moved.toLocaleString("fa-IR")} فایل جابه‌جا شد` : "فایل‌ها از قبل در این پوشه بودند");
  });
}

export async function deleteMediaAction(ids: number[]) {
  return adminAction(async () => {
    const v = validate(zIds, ids);
    if ("error" in v) return v.error;
    const count = await deleteMedia(v.data);
    invalidate("catalog", "blog");
    return ok(`${count.toLocaleString("fa-IR")} فایل حذف شد`);
  });
}
