import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Countdown } from "@/components/shared/countdown";
import type { ProductSummary } from "@/lib/types";

export function Deals({ products }: { products: ProductSummary[] }) {
  const deadline = products.flatMap((p) => p.dealEndsAt ? [p.dealEndsAt] : []).sort()[0];
  return (
    <section className="container-x scroll-mt-24" id="deals">
      <div className="rounded-3xl bg-coral-soft/65 p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black text-coral-dark md:text-2xl">تخفیف‌های ویژه</h2>
          {deadline && <Countdown deadline={deadline} />}
          <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-coral" href={products.length ? "/products?deal=1" : "/products"}>
            {products.length ? "همه تخفیف‌ها" : "همه محصولات"} <ArrowLeft className="size-4" />
          </Link>
        </div>
        {products.length ? (
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : <p className="mt-1 text-sm text-muted-foreground">در حال حاضر پیشنهاد ویژه‌ای فعال نیست.</p>}
      </div>
    </section>
  );
}
