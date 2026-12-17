import { hasProductMask, renderProductPhoto } from "@/lib/server/product-photo";
import { getObject } from "@/lib/server/storage";

/** Render the storefront version; media downloads and the original files stay untouched. */
export async function GET(_request: Request, { params }: RouteContext<"/api/product-photo/[name]">) {
  const { name } = await params;
  if (!hasProductMask(name)) return new Response(null, { status: 404 });
  try {
    const { Body } = await getObject(`products/images/${name}.webp`);
    if (!Body) return new Response(null, { status: 404 });
    const photo = await renderProductPhoto(name, await Body.transformToByteArray());
    return new Response(new Uint8Array(photo), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
    });
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    return new Response(null, { status: status === 404 ? 404 : 502 });
  }
}
