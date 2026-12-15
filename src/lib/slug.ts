/**
 * Slugs used in public URLs (products, categories, posts …).
 * Persian letters are allowed so editors can keep readable Persian URLs,
 * but anything that could break a URL path is stripped.
 */
export const SLUG_RE = /^[a-z0-9؀-ۿ]+(?:-[a-z0-9؀-ۿ]+)*$/;

export function slugify(input: string, max = 200): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "") // Arabic diacritics
    .replace(/[‌‏‎]/g, "-") // ZWNJ & direction marks
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[^a-z0-9؀-ۿ]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}
