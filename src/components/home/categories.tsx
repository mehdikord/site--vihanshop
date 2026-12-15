import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, LayoutGrid } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { SectionHeading } from "@/components/shared/section-heading";
import type { CategoryItem } from "@/lib/types";
import { toFa } from "@/lib/format";

/** Compact category row: framed rounded-square tiles with a hover lift, arrow chip and count pill. */
export function Categories({ categories }: { categories: CategoryItem[] }) {
  return (
    <section className="container-x py-16 md:py-24" id="categories">
      <SectionHeading
        eyebrow={
          <>
            <LayoutGrid className="size-3.5" /> دسته‌بندی‌ها
          </>
        }
        title="خرید بر اساس دسته‌بندی"
        href="/products"
        linkLabel="همه محصولات"
        className="mb-7 md:mb-10"
      />

      <AnimatedContent
        distance={40}
        duration={0.7}
        stagger={0.05}
        threshold={0.08}
        className="grid grid-cols-4 gap-x-2.5 gap-y-5 sm:gap-x-4 lg:grid-cols-8 lg:gap-x-5"
      >
        {categories.map((c) => {
          const count = c.productCount;
          return (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="group flex flex-col items-center text-center">
              {/* frame */}
              <span className="block w-full rounded-[1.1rem] border border-border bg-milk p-1 shadow-[0_10px_30px_-22px_rgba(31,25,21,0.45)] transition duration-500 group-hover:-translate-y-1.5 group-hover:border-coral/40 group-hover:bg-coral-soft group-hover:shadow-[0_18px_36px_-20px_rgba(244,80,44,0.55)] sm:rounded-[1.6rem] sm:p-1.5">
                {/* photo */}
                <span className="relative block aspect-square overflow-hidden rounded-[0.8rem] bg-sand sm:rounded-[1.2rem]">
                  {c.image && (
                    <Image
                      src={c.image}
                      alt={c.name}
                      fill
                      sizes="(min-width: 1024px) 150px, 25vw"
                      className="object-cover transition duration-700 ease-out group-hover:scale-110"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  <span className="absolute end-1.5 top-1.5 grid size-7 scale-50 place-items-center rounded-full bg-coral text-white opacity-0 shadow-lg transition duration-500 group-hover:scale-100 group-hover:opacity-100 sm:end-2 sm:top-2 sm:size-8">
                    <ArrowUpLeft className="size-4" />
                  </span>

                  <span className="absolute bottom-2 start-2 hidden rounded-full bg-milk/90 px-2 py-0.5 text-[0.65rem] font-bold text-ink backdrop-blur sm:inline-block">
                    {toFa(count)} محصول
                  </span>
                </span>
              </span>

              <span className="mt-2.5 text-[0.7rem] font-extrabold leading-5 text-ink transition-colors group-hover:text-coral sm:mt-3 sm:text-sm">
                {c.name}
              </span>
            </Link>
          );
        })}
      </AnimatedContent>
    </section>
  );
}
