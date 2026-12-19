import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CategoryItem } from "@/lib/types";

export function Categories({ categories }: { categories: CategoryItem[] }) {
  const drinkware = categories.find((category) => category.slug === "drinkware");
  const items = categories.map((category) => ({
    key: category.slug,
    name: category.name,
    image: category.image,
    href: `/products?category=${category.slug}`,
  }));

  if (drinkware) {
    items.push({
      key: "mugs-travel-mugs-water-flasks",
      name: "ماگ، تراول ماگ و قمقمه",
      image: drinkware.image,
      href: "/products?category=mugs,travel-mugs,water-flasks",
    });
  }

  return (
    <section className="container-x scroll-mt-24 py-8 md:py-12" id="categories">
      <div className="mb-5 flex items-center justify-between gap-3 md:mb-7">
        <h2 className="text-lg font-black md:text-2xl">دسته‌بندی‌ها</h2>
        <Link href="/products" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-coral">
          همه محصولات <ArrowLeft className="size-4" />
        </Link>
      </div>
      <div className="grid grid-cols-4 gap-x-3 gap-y-4 sm:gap-5 md:grid-cols-8">
        {items.map((item) => (
          <Link key={item.key} href={item.href} className="group flex flex-col items-center gap-2 text-center hover:text-coral">
            <span className="relative block aspect-square w-full max-w-32 overflow-hidden rounded-full bg-sand ring-1 ring-border ring-offset-2 ring-offset-background transition group-hover:ring-coral">
              {item.image && <Image src={item.image} alt="" fill sizes="(min-width: 768px) 128px, 22vw" className="object-cover" />}
            </span>
            <span className="text-xs leading-5 font-bold sm:text-sm">{item.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
