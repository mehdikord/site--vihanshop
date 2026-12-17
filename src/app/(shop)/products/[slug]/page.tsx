import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ListChecks, MessagesSquare, ScrollText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { Reviews } from "@/components/product/reviews";
import { SimilarProducts } from "@/components/product/similar-products";
import { getProductBySlug, getProductReviews, getProductSlugs, getSimilar } from "@/lib/server/catalog";
import { getSiteInfo } from "@/lib/server/settings";
import { toFa } from "@/lib/format";

export async function generateStaticParams() {
  try {
    const slugs = await getProductSlugs();
    // at least one entry is required; an unknown slug simply renders the 404 page
    return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
  } catch {
    // Database unreachable at build time — prerender nothing dynamically.
    // Unknown slugs will hit the notFound() path below at request time.
    return [{ slug: "_" }];
  }
}

const decode = (slug: string) => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return "";
  }
};

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(decode(slug));
  if (!product) return { title: "محصول پیدا نشد" };
  const title = product.isSample ? `${product.name} (نمونه)` : product.metaTitle || product.name;
  const description = product.metaDescription || product.short;
  return {
    title,
    description,
    robots: product.isSample ? { index: false, follow: false } : undefined,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title, description, images: product.images[0] ? [product.images[0]] : undefined },
  };
}

const tabTrigger =
  "h-12! flex-none gap-2 rounded-full! border-0! px-5! text-sm font-bold text-muted-foreground! data-[state=active]:bg-ink! data-[state=active]:text-white! data-[state=active]:shadow-none! after:hidden!";

// Known products are prerendered; new slugs render on demand and unknown ones return a real 404.
export const instant = false;

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(decode(slug));
  if (!product) notFound();

  const [reviews, similar, site] = await Promise.all([getProductReviews(product.id), getSimilar(product, 10), getSiteInfo()]);

  // structured data for search engines ("<" escaped so the JSON can never close the script tag)
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short,
    image: product.images,
    sku: String(product.id),
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : { "@type": "Brand", name: site.name },
    ...(product.reviewCount > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } }),
    offers: {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: product.finalPrice * 10,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  }).replace(/</g, "\\u003c");

  return (
    <>
      {!product.isSample && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <div className="relative overflow-hidden">
        <span className="pointer-events-none absolute -end-32 top-0 -z-10 size-[28rem] rounded-full bg-sand/60 blur-3xl" />
        <span className="pointer-events-none absolute -start-40 top-72 -z-10 size-[26rem] rounded-full bg-coral-soft/60 blur-3xl" />

        <div className="container-x pt-6 md:pt-10">
          <nav className="no-scrollbar flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-xs text-muted-foreground" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-coral">
              خانه
            </Link>
            <ChevronLeft className="size-3.5" />
            <Link href="/products" className="hover:text-coral">
              محصولات
            </Link>
            <ChevronLeft className="size-3.5" />
            <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-coral">
              {product.categoryName}
            </Link>
            <ChevronLeft className="size-3.5" />
            <span className="font-semibold text-ink">{product.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <Gallery images={product.images} name={product.name} discount={product.discount} isNew={product.isNew} isSample={product.isSample} />
            </div>
            <BuyBox product={product} />
          </div>
        </div>
      </div>

      {/* details */}
      <section className="container-x pt-16 md:pt-24" id="reviews">
        <Tabs defaultValue="description">
          <TabsList className="no-scrollbar h-auto! w-full justify-start gap-1.5 overflow-x-auto rounded-full! border border-border bg-milk! p-1.5! sm:w-fit">
            <TabsTrigger value="description" className={tabTrigger}>
              <ScrollText className="size-4" /> معرفی محصول
            </TabsTrigger>
            <TabsTrigger value="specs" className={tabTrigger}>
              <ListChecks className="size-4" /> مشخصات
            </TabsTrigger>
            {!product.isSample && <TabsTrigger value="reviews" className={tabTrigger}>
              <MessagesSquare className="size-4" /> نظرات کاربران
              <span className="rounded-full bg-coral px-2 py-0.5 text-[0.65rem] text-white">{toFa(product.reviewCount)}</span>
            </TabsTrigger>}
          </TabsList>

          <TabsContent value="description" className="mt-8">
            <div className={product.isSample ? "" : "grid gap-8 lg:grid-cols-[1.4fr_1fr]"}>
              <div className="rounded-[2rem] border border-border bg-milk p-6 md:p-9">
                <h2 className="text-xl font-black text-ink md:text-2xl">درباره‌ی {product.name}</h2>
                {product.description ? (
                  // sanitized server-side (src/lib/server/html.ts)
                  <div className="rich-content mt-4" dangerouslySetInnerHTML={{ __html: product.description }} />
                ) : (
                  <p className="mt-4 text-[0.95rem] leading-9 text-ink/75">{product.short || "توضیحاتی برای این محصول ثبت نشده است."}</p>
                )}
              </div>
              {!product.isSample && <div className="rounded-[2rem] bg-sand p-6 md:p-9">
                <h3 className="text-lg font-black text-ink">نکات نگهداری</h3>
                <ul className="mt-4 space-y-3 text-sm leading-7 text-ink/85">
                  <li>• پیش از اولین استفاده با آب ولرم و شوینده‌ی ملایم بشویید.</li>
                  <li>• از تغییر ناگهانی دما (شوک حرارتی) خودداری کنید.</li>
                  <li>• برای تمیزکاری از اسکاچ نرم استفاده کنید تا سطح محصول سالم بماند.</li>
                  <li>• بسته‌بندی محصول را تا اطمینان از سلامت کالا نگه دارید.</li>
                </ul>
              </div>}
            </div>
          </TabsContent>

          <TabsContent value="specs" className="mt-8">
            <div className="overflow-hidden rounded-[2rem] border border-border bg-milk">
              {product.specs.length > 0 ? (
                <dl>
                  {product.specs.map((s, i) => (
                    <div
                      key={`${s.label}-${i}`}
                      className={`grid grid-cols-[9rem_1fr] gap-4 px-6 py-4 text-sm md:grid-cols-[14rem_1fr] md:px-9 ${i % 2 ? "bg-cream/70" : ""}`}
                    >
                      <dt className="font-semibold text-muted-foreground">{s.label}</dt>
                      <dd className="font-bold text-ink">{toFa(s.value)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="px-6 py-10 text-center text-sm text-muted-foreground">مشخصات فنی این محصول هنوز ثبت نشده است.</p>
              )}
            </div>
          </TabsContent>

          {!product.isSample && <TabsContent value="reviews" className="mt-8">
            <Reviews productId={product.id} summary={reviews} rating={product.rating} reviewCount={product.reviewCount} />
          </TabsContent>}
        </Tabs>
      </section>

      {similar.length > 0 && <SimilarProducts products={similar} categoryHref={`/products?category=${encodeURIComponent(product.category)}`} />}
      {/* spacer for the mobile sticky add-to-cart bar */}
      <div className="h-16 lg:hidden" />
    </>
  );
}
