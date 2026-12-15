import { MEDIA_EXTENSIONS, extensionOf, normalizeMediaPath } from "@/lib/media";
import { getObject } from "@/lib/server/storage";

/**
 * Streams a media file from private object storage.
 * Public URLs look like /products/images/mug-01.webp — `proxy.ts` rewrites them here.
 * Supports HTTP Range (video seeking) and conditional requests (ETag / 304).
 */
const RANGE_RE = /^bytes=\d*-\d*$/;

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
}

export async function GET(request: Request, ctx: RouteContext<"/api/media/[...path]">) {
  const { path } = await ctx.params;
  const key = normalizeMediaPath(path.map((p) => decodeURIComponent(p)).join("/"));
  if (!key) return notFound();

  const info = MEDIA_EXTENSIONS[extensionOf(key)];
  const rangeHeader = request.headers.get("range");
  const range = rangeHeader && RANGE_RE.test(rangeHeader) ? rangeHeader : null;
  const ifNoneMatch = range ? null : request.headers.get("if-none-match");

  let object;
  try {
    object = await getObject(key, range);
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404 || status === 403) return notFound();
    if (status === 416) return new Response(null, { status: 416 });
    console.error("[media] storage error", key, error);
    return new Response("Storage unavailable", { status: 502 });
  }

  const etag = object.ETag;
  if (ifNoneMatch && etag && ifNoneMatch === etag) {
    await object.Body?.transformToByteArray().catch(() => {});
    return new Response(null, { status: 304, headers: { ETag: etag } });
  }

  const headers = new Headers({
    "Content-Type": info.mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `inline; filename="${key.split("/").pop()}"`,
  });
  if (etag) headers.set("ETag", etag);
  if (object.LastModified) headers.set("Last-Modified", object.LastModified.toUTCString());
  if (object.ContentLength !== undefined) headers.set("Content-Length", String(object.ContentLength));
  if (object.ContentRange) headers.set("Content-Range", object.ContentRange);

  const body = object.Body?.transformToWebStream();
  return new Response(body as ReadableStream, { status: range && object.ContentRange ? 206 : 200, headers });
}
