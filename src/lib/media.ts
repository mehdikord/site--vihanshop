/**
 * Media helpers shared by server and client code.
 *
 * Every uploaded file is stored in object storage under its `path`
 * (e.g. "products/images/mug-01.webp") and is publicly served by the app
 * from the very same URL path: https://site.com/products/images/mug-01.webp
 */

export type MediaKind = "image" | "video" | "audio" | "document";

type ExtInfo = { mime: string; kind: MediaKind };

export const MEDIA_EXTENSIONS: Record<string, ExtInfo> = {
  jpg: { mime: "image/jpeg", kind: "image" },
  jpeg: { mime: "image/jpeg", kind: "image" },
  png: { mime: "image/png", kind: "image" },
  webp: { mime: "image/webp", kind: "image" },
  avif: { mime: "image/avif", kind: "image" },
  gif: { mime: "image/gif", kind: "image" },
  mp4: { mime: "video/mp4", kind: "video" },
  webm: { mime: "video/webm", kind: "video" },
  mp3: { mime: "audio/mpeg", kind: "audio" },
  ogg: { mime: "audio/ogg", kind: "audio" },
  pdf: { mime: "application/pdf", kind: "document" },
};

/** Max upload size per media kind (bytes). */
export const MEDIA_MAX_SIZE: Record<MediaKind, number> = {
  image: 10 * 1024 * 1024,
  video: 200 * 1024 * 1024,
  audio: 30 * 1024 * 1024,
  document: 20 * 1024 * 1024,
};

export const MEDIA_ACCEPT = Object.keys(MEDIA_EXTENSIONS)
  .map((e) => `.${e}`)
  .join(",");

/**
 * Root url segments that can never be used as a top-level media folder,
 * because they are owned by the app (routes or files in /public).
 */
export const RESERVED_ROOT_SEGMENTS = new Set(["_next", "api", "admins", "images", "fonts", "static"]);

/** A safe url segment: lowercase latin letters, digits and dashes. */
export const SEGMENT_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A safe file name: segment + "." + allowed extension. */
export const FILE_NAME_RE = /^[a-z0-9]+(?:[-_][a-z0-9]+)*\.[a-z0-9]{2,5}$/;

export function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i < 0 ? "" : name.slice(i + 1).toLowerCase();
}

export function kindOfExtension(ext: string): MediaKind | null {
  return MEDIA_EXTENSIONS[ext]?.kind ?? null;
}

/** Validates a storage path ("a/b/file.ext"). Returns null when it is not a valid media path. */
export function normalizeMediaPath(raw: string): string | null {
  const path = raw.replace(/^\/+/, "");
  if (!path || path.length > 600) return null;
  const parts = path.split("/");
  const file = parts.pop()!;
  if (!FILE_NAME_RE.test(file) || !MEDIA_EXTENSIONS[extensionOf(file)]) return null;
  if (parts.some((p) => !SEGMENT_RE.test(p))) return null;
  if (parts.length > 0 && RESERVED_ROOT_SEGMENTS.has(parts[0])) return null;
  return path;
}

/** Public (site-relative) url of a media path. */
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  return `/${path}`;
}

/** The original download stays available from the media library. */
export function productImageUrl(path: string | null | undefined) {
  const match = path?.match(/^products\/images\/(black-matte-ceramic-set-01|cream-ceramic-set-01|double-glass-teapot-01)\.webp$/);
  return match ? `/api/product-photo/${match[1]}` : mediaUrl(path);
}

/** Turns arbitrary text into a url segment ("My Folder 2" -> "my-folder-2"). Non-latin text yields "". */
export function slugifySegment(input: string, max = 60): string {
  return input
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}
