import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { CategoryItem, ProductSummary } from "@/lib/types";

export function CategoryShelf({ category, title, products }: {
  category: CategoryItem;
  title: string;
  products: ProductSummary[];
}) {
  if (!products.length) return null;
  return (
    <section className="container-x py-6 md:py-9">
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
        <Link href={`/products?category=${encodeURIComponent(category.slug)}`}
          className="group relative isolate col-span-full flex min-h-32 flex-col items-start justify-end overflow-hidden rounded-3xl bg-coral-dark p-5 text-white lg:col-span-1 lg:min-h-64">
          {category.image && <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 245px, 100vw"
            className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />}
          <span className="absolute inset-0 -z-10 bg-gradient-to-l from-ink/90 to-ink/15 lg:bg-gradient-to-t" />
          <h2 className="text-xl leading-9 font-black">{title}</h2>
          <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold">{category.name}<ArrowLeft className="size-4 shrink-0" /></span>
        </Link>
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
