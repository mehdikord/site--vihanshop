import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { ProductSummary } from "@/lib/types";

export function NewArrivals({ products }: { products: ProductSummary[] }) {
  return (
    <section className="container-x py-8 md:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black md:text-2xl">جدیدترین محصولات</h2>
        <Link href="/products?sort=newest" className="inline-flex items-center gap-2 text-sm font-bold text-coral">
          مشاهده همه <ArrowLeft className="size-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
