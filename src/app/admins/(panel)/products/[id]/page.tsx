import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { idParam } from "@/lib/server/list-params";
import { loadProduct, loadProductOptions } from "../form-data";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "ویرایش محصول" };
// per-request admin page (session + live data)
export const instant = false;

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = idParam((await params).id);
  if (!id) notFound();
  const [product, options] = await Promise.all([loadProduct(id), loadProductOptions()]);
  if (!product) notFound();
  return <ProductForm key={product.id} initial={product} options={options} />;
}
