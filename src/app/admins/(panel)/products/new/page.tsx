import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { emptyProduct, loadProductOptions } from "../form-data";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "محصول جدید" };
// per-request admin page (session + live data)
export const instant = false;

export default async function NewProductPage() {
  await requireAdmin();
  const options = await loadProductOptions();
  return <ProductForm initial={{ ...emptyProduct, categoryId: options.categories[0]?.id ?? null }} options={options} />;
}
