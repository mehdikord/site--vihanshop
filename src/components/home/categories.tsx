import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CategoryItem } from "@/lib/types";

export function Categories({ categories }: { categories: CategoryItem[] }) {
  return (
    <section className="container-x scroll-mt-24 py-8 md:py-12" id="categories">
      <div className="mb-5 flex items-center justify-between gap-3 md:mb-7">
        <h2 className="text-lg font-black md:text-2xl">دسته‌بندی‌ها</h2>
        <Link href="/products" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-coral">
          همه محصولات <ArrowLeft className="size-4" />
        </Link>
      </div>
      <div className="grid grid-cols-4 gap-x-3 gap-y-4 sm:gap-5 md:grid-cols-8">
        {categories.map((c) => (
          <Link key={c.slug} href={`/products?category=${c.slug}`} className="group flex flex-col items-center gap-2.5 text-center transition-colors hover:text-coral">
            <span className="relative block aspect-square w-full max-w-36 overflow-hidden rounded-lg bg-sand ring-1 ring-border transition-shadow group-hover:shadow-md group-hover:ring-coral md:rounded-xl">
              {c.image && <Image src={c.image} alt="" fill sizes="(min-width: 1344px) 144px, (min-width: 768px) 12vw, (min-width: 640px) 144px, 22vw" className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />}
            </span>
            <span className="text-xs leading-5 font-bold sm:text-sm">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
