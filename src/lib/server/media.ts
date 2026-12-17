import "server-only";
import sharp from "sharp";
import type { Prisma } from "@/generated/prisma/client";
import type { MediaCrumb, MediaFolderItem, MediaItem, MediaListing, MediaRef } from "@/lib/admin-types";
import { FILE_NAME_RE, MEDIA_EXTENSIONS, MEDIA_MAX_SIZE, RESERVED_ROOT_SEGMENTS, extensionOf, formatBytes, mediaUrl, slugifySegment, type MediaKind } from "@/lib/media";
import { db } from "./db";
import { UserError } from "./errors";
import { deleteObjects, moveObject, objectExists, putObject } from "./storage";

export const MEDIA_PAGE_SIZE = 48;

/* ------------------------------------------------------------------ */
/* Mapping                                                             */
/* ------------------------------------------------------------------ */

export const mediaSelect = {
  id: true,
  path: true,
  fileName: true,
  originalName: true,
  mimeType: true,
  extension: true,
  type: true,
  size: true,
  width: true,
  height: true,
  title: true,
  alt: true,
  folderId: true,
  createdAt: true,
} satisfies Prisma.MediaSelect;

type MediaRow = Prisma.MediaGetPayload<{ select: typeof mediaSelect }>;

export function toMediaItem(row: MediaRow): MediaItem {
  return {
    id: Number(row.id),
    url: mediaUrl(row.path),
    path: row.path,
    fileName: row.fileName,
    originalName: row.originalName,
    mimeType: row.mimeType,
    extension: row.extension,
    type: row.type,
    size: row.size,
    width: row.width,
    height: row.height,
    title: row.title,
    alt: row.alt,
    folderId: row.folderId === null ? null : Number(row.folderId),
    createdAt: row.createdAt.toISOString(),
  };
}

export const mediaRefSelect = { id: true, path: true, alt: true, width: true, height: true, type: true, fileName: true } satisfies Prisma.MediaSelect;

export function toMediaRef(row: Prisma.MediaGetPayload<{ select: typeof mediaRefSelect }>): MediaRef {
  return { id: Number(row.id), url: mediaUrl(row.path), alt: row.alt, width: row.width, height: row.height, type: row.type, fileName: row.fileName };
}

const folderSelect = {
  id: true,
  name: true,
  slug: true,
  path: true,
  parentId: true,
  _count: { select: { files: true, children: true } },
} satisfies Prisma.MediaFolderSelect;

function toFolderItem(row: Prisma.MediaFolderGetPayload<{ select: typeof folderSelect }>): MediaFolderItem {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    path: row.path,
    parentId: row.parentId === null ? null : Number(row.parentId),
    filesCount: row._count.files,
    foldersCount: row._count.children,
  };
}

/* ------------------------------------------------------------------ */
/* Browsing                                                            */
/* ------------------------------------------------------------------ */

export type BrowseOptions = { folderId: number | null; q?: string; type?: MediaKind | ""; page?: number; sort?: "newest" | "oldest" | "name" | "size" };

export async function browseMedia({ folderId, q = "", type = "", page = 1, sort = "newest" }: BrowseOptions): Promise<MediaListing> {
  const folderRow = folderId ? await db.mediaFolder.findUnique({ where: { id: BigInt(folderId) }, select: folderSelect }) : null;
  const folder = folderRow ? toFolderItem(folderRow) : null;
  const currentId = folder ? BigInt(folder.id) : null;
  const search = q.trim().slice(0, 100);

  // Bundled sample images are not S3 objects; keep them out of the media manager.
  const where: Prisma.MediaWhereInput = {
    NOT: { path: { startsWith: "images/" } },
    ...(search ? { OR: [{ fileName: { contains: search } }, { originalName: { contains: search } }, { title: { contains: search } }, { alt: { contains: search } }] } : { folderId: currentId }),
    ...(type && { type }),
  };
  const orderBy: Prisma.MediaOrderByWithRelationInput[] =
    sort === "oldest" ? [{ id: "asc" }] : sort === "name" ? [{ fileName: "asc" }] : sort === "size" ? [{ size: "desc" }] : [{ id: "desc" }];

  const [folders, total] = await Promise.all([
    search ? Promise.resolve([]) : db.mediaFolder.findMany({ where: { parentId: currentId }, orderBy: { name: "asc" }, select: folderSelect }),
    db.media.count({ where }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / MEDIA_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const rows = await db.media.findMany({ where, orderBy, skip: (current - 1) * MEDIA_PAGE_SIZE, take: MEDIA_PAGE_SIZE, select: mediaSelect });

  return {
    folder,
    crumbs: await folderCrumbs(folderRow ? folderRow.id : null),
    folders: folders.map(toFolderItem),
    items: rows.map(toMediaItem),
    total,
    page: current,
    pageCount,
  };
}

async function folderCrumbs(folderId: bigint | null): Promise<MediaCrumb[]> {
  const crumbs: MediaCrumb[] = [];
  let id = folderId;
  // walk up (bounded to avoid cycles)
  for (let i = 0; id !== null && i < 20; i++) {
    const row: { id: bigint; name: string; parentId: bigint | null } | null = await db.mediaFolder.findUnique({ where: { id }, select: { id: true, name: true, parentId: true } });
    if (!row) break;
    crumbs.unshift({ id: Number(row.id), name: row.name });
    id = row.parentId;
  }
  return [{ id: null, name: "رسانه" }, ...crumbs];
}

/** Every folder as a flat, indented list (for "move to" selects). */
export async function folderOptions(): Promise<{ id: number; label: string; path: string; depth: number }[]> {
  const rows = await db.mediaFolder.findMany({ select: { id: true, name: true, path: true, parentId: true }, orderBy: { path: "asc" } });
  return rows.map((r) => ({ id: Number(r.id), label: r.name, path: r.path, depth: r.path.split("/").length - 1 }));
}

/* ------------------------------------------------------------------ */
/* Folders                                                             */
/* ------------------------------------------------------------------ */

export class MediaError extends UserError {}

export async function createFolder(parentId: number | null, name: string, slugInput?: string) {
  const parent = parentId ? await db.mediaFolder.findUnique({ where: { id: BigInt(parentId) } }) : null;
  if (parentId && !parent) throw new MediaError("پوشه‌ی والد پیدا نشد");
  if (parent && parent.path.split("/").length >= 6) throw new MediaError("حداکثر عمق پوشه‌ها ۶ سطح است");

  const slug = slugifySegment(slugInput || name);
  if (!slug) throw new MediaError("برای نام پوشه در نشانی، حروف یا اعداد انگلیسی وارد کنید");
  if (!parent && RESERVED_ROOT_SEGMENTS.has(slug)) throw new MediaError(`نام «${slug}» برای پوشه‌ی اصلی رزرو شده است`);

  const path = parent ? `${parent.path}/${slug}` : slug;
  const exists = await db.mediaFolder.findUnique({ where: { path }, select: { id: true } });
  if (exists) throw new MediaError("پوشه‌ای با این نشانی در همین مسیر وجود دارد");

  return db.mediaFolder.create({ data: { parentId: parent?.id ?? null, name, slug, path } });
}

export async function deleteFolder(id: number) {
  const folder = await db.mediaFolder.findUnique({ where: { id: BigInt(id) }, select: { id: true, _count: { select: { files: true, children: true } } } });
  if (!folder) throw new MediaError("پوشه پیدا نشد");
  if (folder._count.files || folder._count.children) throw new MediaError("فقط پوشه‌ی خالی قابل حذف است؛ ابتدا فایل‌ها و زیرپوشه‌ها را جابه‌جا یا حذف کنید");
  await db.mediaFolder.delete({ where: { id: folder.id } });
}

/* ------------------------------------------------------------------ */
/* Upload                                                              */
/* ------------------------------------------------------------------ */

/** Checks the first bytes of a file against the signature of its extension. */
function matchesSignature(ext: string, buf: Buffer): boolean {
  const hex = buf.subarray(0, 16).toString("hex");
  const ascii = buf.subarray(0, 16).toString("latin1");
  switch (ext) {
    case "jpg":
    case "jpeg":
      return hex.startsWith("ffd8ff");
    case "png":
      return hex.startsWith("89504e470d0a1a0a");
    case "gif":
      return ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a");
    case "webp":
      return ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP";
    case "avif":
      return ascii.slice(4, 8) === "ftyp" && /avi[fs]|mif1|msf1/.test(buf.subarray(8, 32).toString("latin1"));
    case "mp4":
      return ascii.slice(4, 8) === "ftyp";
    case "webm":
      return hex.startsWith("1a45dfa3");
    case "mp3":
      return ascii.startsWith("ID3") || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
    case "ogg":
      return ascii.startsWith("OggS");
    case "pdf":
      return ascii.startsWith("%PDF-");
    default:
      return false;
  }
}

/** Builds a safe, unique file name inside a folder ("Photo 1.JPG" -> "photo-1.jpg", "photo-1-2.jpg", …). */
async function uniqueFileName(folderPath: string | null, desired: string, ext: string, ignoreId?: bigint): Promise<string> {
  const base = slugifySegment(desired.replace(/\.[^.]+$/, ""), 80) || `file-${Date.now().toString(36)}`;
  for (let i = 0; i < 200; i++) {
    const name = i === 0 ? `${base}.${ext}` : `${base}-${i + 1}.${ext}`;
    const path = folderPath ? `${folderPath}/${name}` : name;
    const taken = await db.media.findUnique({ where: { path }, select: { id: true } });
    if (taken && taken.id !== ignoreId) continue;
    if (!taken && (await objectExists(path))) continue;
    return name;
  }
  return `${base}-${Date.now().toString(36)}.${ext}`;
}

export async function uploadMedia({ file, folderId, adminId }: { file: File; folderId: number | null; adminId: number }): Promise<MediaItem> {
  const originalName = (file.name || "file").slice(0, 255);
  const ext = extensionOf(originalName);
  const info = MEDIA_EXTENSIONS[ext];
  if (!info) throw new MediaError(`فرمت «${ext || "نامشخص"}» مجاز نیست`);
  if (file.size <= 0) throw new MediaError("فایل خالی است");
  if (file.size > MEDIA_MAX_SIZE[info.kind]) throw new MediaError(`حداکثر حجم مجاز برای این نوع فایل ${formatBytes(MEDIA_MAX_SIZE[info.kind])} است`);

  const folder = folderId ? await db.mediaFolder.findUnique({ where: { id: BigInt(folderId) } }) : null;
  if (folderId && !folder) throw new MediaError("پوشه‌ی مقصد پیدا نشد");

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesSignature(ext, buffer)) throw new MediaError("محتوای فایل با پسوند آن همخوانی ندارد");

  let width: number | null = null;
  let height: number | null = null;
  if (info.kind === "image") {
    try {
      const meta = await sharp(buffer, { animated: ext === "gif" || ext === "webp", limitInputPixels: 100_000_000 }).metadata();
      width = meta.width ?? null;
      height = meta.pageHeight ?? meta.height ?? null;
      // EXIF orientation 5-8 swaps the displayed dimensions
      if (meta.orientation && meta.orientation >= 5 && width && height) [width, height] = [height, width];
    } catch {
      throw new MediaError("فایل تصویر معتبر نیست یا آسیب دیده است");
    }
  }

  const fileName = await uniqueFileName(folder?.path ?? null, originalName, ext);
  const path = folder ? `${folder.path}/${fileName}` : fileName;
  if (!FILE_NAME_RE.test(fileName)) throw new MediaError("نام فایل معتبر نیست");

  // the unique `path` row is created first, so two concurrent uploads can never write the same storage key
  const row = await db.media.create({
      data: {
        folderId: folder?.id ?? null,
        uploadedById: BigInt(adminId),
        path,
        fileName,
        originalName,
        mimeType: info.mime,
        extension: ext,
        type: info.kind,
        size: file.size,
        width,
        height,
        title: originalName.replace(/\.[^.]+$/, "").slice(0, 200),
      },
      select: mediaSelect,
    });
  try {
    await putObject(path, buffer, info.mime);
  } catch (error) {
    // keep storage and database in sync
    await db.media.delete({ where: { id: row.id } }).catch(() => undefined);
    throw error;
  }
  return toMediaItem(row);
}

/* ------------------------------------------------------------------ */
/* Rename / move / delete                                              */
/* ------------------------------------------------------------------ */

/** Rewrites "/old/path.ext" to "/new/path.ext" inside rich text content that embeds the file. */
async function rewriteContentReferences(oldPath: string, newPath: string) {
  const from = mediaUrl(oldPath);
  const to = mediaUrl(newPath);
  const [products, posts] = await Promise.all([
    db.product.findMany({ where: { description: { contains: from } }, select: { id: true, description: true } }),
    db.post.findMany({ where: { content: { contains: from } }, select: { id: true, content: true } }),
  ]);
  // only replace whole url occurrences (inside quotes) so "/a/b.jpg" never rewrites "/a/b.jpg2"
  const re = new RegExp(`(["'(])${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=["')?#])`, "g");
  for (const p of products) {
    const next = p.description?.replace(re, `$1${to}`);
    if (next !== p.description) await db.product.update({ where: { id: p.id }, data: { description: next } });
  }
  for (const p of posts) {
    const next = p.content?.replace(re, `$1${to}`);
    if (next !== p.content) await db.post.update({ where: { id: p.id }, data: { content: next } });
  }
  return products.length + posts.length;
}

async function relocate(media: { id: bigint; path: string; extension: string; folderId: bigint | null }, folder: { id: bigint; path: string } | null, desiredName: string) {
  if (media.path.startsWith("images/")) throw new MediaError("تصویر نمونه قابل جابه‌جایی نیست");
  const fileName = await uniqueFileName(folder?.path ?? null, desiredName, media.extension, media.id);
  const path = folder ? `${folder.path}/${fileName}` : fileName;
  if (path === media.path) return { path, changed: false };
  // reserve the new path in the database first (unique), then move the object
  const before = await db.media.update({ where: { id: media.id }, data: { path, fileName, folderId: folder?.id ?? null }, select: { id: true } });
  try {
    await moveObject(media.path, path);
  } catch (error) {
    await db.media
      .update({ where: { id: before.id }, data: { path: media.path, fileName: media.path.split("/").pop()!, folderId: media.folderId } })
      .catch(() => undefined);
    throw error;
  }
  await rewriteContentReferences(media.path, path);
  return { path, changed: true };
}

export async function updateMediaDetails(id: number, data: { title: string | null; alt: string | null; fileName?: string }) {
  const media = await db.media.findUnique({ where: { id: BigInt(id) }, select: { id: true, path: true, extension: true, fileName: true, folderId: true, folder: { select: { id: true, path: true } } } });
  if (!media) throw new MediaError("فایل پیدا نشد");

  const desired = data.fileName?.trim();
  if (desired && slugifySegment(desired.replace(/\.[^.]+$/, ""), 80) !== media.fileName.replace(/\.[^.]+$/, "")) {
    if (!slugifySegment(desired.replace(/\.[^.]+$/, ""), 80)) throw new MediaError("نام فایل باید شامل حروف یا اعداد انگلیسی باشد");
    await relocate(media, media.folder, desired);
  }
  const row = await db.media.update({ where: { id: media.id }, data: { title: data.title, alt: data.alt }, select: mediaSelect });
  return toMediaItem(row);
}

export async function moveMedia(ids: number[], folderId: number | null) {
  const folder = folderId ? await db.mediaFolder.findUnique({ where: { id: BigInt(folderId) }, select: { id: true, path: true } }) : null;
  if (folderId && !folder) throw new MediaError("پوشه‌ی مقصد پیدا نشد");
  const items = await db.media.findMany({ where: { id: { in: ids.map(BigInt) } }, select: { id: true, path: true, extension: true, fileName: true, folderId: true } });
  let moved = 0;
  for (const m of items) {
    if ((m.folderId ?? null) === (folder?.id ?? null)) continue;
    const res = await relocate(m, folder, m.fileName);
    if (res.changed) moved++;
  }
  return moved;
}

/** Where a file is used (so it is never deleted from under a product or post by accident). */
export async function mediaUsage(id: number) {
  const mid = BigInt(id);
  const media = await db.media.findUnique({ where: { id: mid }, select: { path: true } });
  if (!media) return null;
  const url = mediaUrl(media.path);
  const [productImages, categories, brands, covers, inProducts, inPosts] = await Promise.all([
    db.productImage.findMany({ where: { mediaId: mid }, select: { product: { select: { id: true, name: true } } }, take: 10 }),
    db.category.findMany({ where: { imageId: mid }, select: { id: true, name: true }, take: 10 }),
    db.brand.findMany({ where: { logoId: mid }, select: { id: true, name: true }, take: 10 }),
    db.post.findMany({ where: { coverId: mid }, select: { id: true, title: true }, take: 10 }),
    db.product.findMany({ where: { description: { contains: url } }, select: { id: true, name: true }, take: 10 }),
    db.post.findMany({ where: { content: { contains: url } }, select: { id: true, title: true }, take: 10 }),
  ]);
  const uses = [
    ...productImages.map((p) => ({ kind: "تصویر محصول", label: p.product.name, href: `/admins/products/${p.product.id}` })),
    ...categories.map((c) => ({ kind: "دسته‌بندی", label: c.name, href: `/admins/categories` })),
    ...brands.map((b) => ({ kind: "برند", label: b.name, href: `/admins/brands` })),
    ...covers.map((p) => ({ kind: "کاور مطلب", label: p.title, href: `/admins/posts/${p.id}` })),
    ...inProducts.map((p) => ({ kind: "متن محصول", label: p.name, href: `/admins/products/${p.id}` })),
    ...inPosts.map((p) => ({ kind: "متن مطلب", label: p.title, href: `/admins/posts/${p.id}` })),
  ];
  return uses;
}

export async function deleteMedia(ids: number[], force = false) {
  const items = await db.media.findMany({ where: { id: { in: ids.map(BigInt) } }, select: { id: true, path: true, fileName: true } });
  if (items.some((item) => item.path.startsWith("images/"))) throw new MediaError("تصویر نمونه قابل حذف نیست");
  if (!force) {
    for (const m of items) {
      const uses = await mediaUsage(Number(m.id));
      if (uses?.length) throw new MediaError(`«${m.fileName}» در ${uses[0].kind} «${uses[0].label}»${uses.length > 1 ? ` و ${uses.length - 1} جای دیگر` : ""} استفاده شده است`);
    }
  }
  await db.media.deleteMany({ where: { id: { in: items.map((m) => m.id) } } });
  await deleteObjects(items.map((m) => m.path));
  return items.length;
}
