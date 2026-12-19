import { Hero } from "@/components/home/hero";
import { Categories } from "@/components/home/categories";
import { Bestsellers } from "@/components/home/bestsellers";
import { Deals } from "@/components/home/deals";
import { NewArrivals } from "@/components/home/new-arrivals";
import { GiftByBudget } from "@/components/home/gift-by-budget";
import { CategoryShelf } from "@/components/home/category-shelf";
import { Features } from "@/components/home/features";
import { Testimonials } from "@/components/home/testimonials";
import { InstagramCta } from "@/components/home/instagram-cta";
import { getBestsellers, getCategories, getDeals, getNewArrivals, getShelfProducts, getTestimonials } from "@/lib/server/catalog";

const shelfTitles: Record<string, string> = {
  "mugs-travel-mugs-water-flasks": "وقت یک فنجان چای",
  dinnerware: "برای میز غذاخوری",
  "storage-and-organization": "نظم در آشپزخانه",
};

export default async function HomePage() {
  const [categories, bestsellers, deals, newArrivals, testimonials] = await Promise.all([
    getCategories(),
    getBestsellers(10),
    getDeals(4),
    getNewArrivals(8),
    getTestimonials(),
  ]);
  const featuredIds = [...deals, ...bestsellers, ...newArrivals].map((p) => p.id);
  const shelves = await Promise.all(categories.filter((c) => Object.hasOwn(shelfTitles, c.slug)).map(async (category) => ({
    category,
    title: shelfTitles[category.slug],
    products: await getShelfProducts([category.slug, ...category.children.map((c) => c.slug)], featuredIds),
  })));

  return (
    <>
      <Hero />
      <Categories categories={categories} />
      <Deals products={deals} />
      <GiftByBudget />
      {bestsellers.length > 0 && <Bestsellers products={bestsellers} />}
      {shelves[0] && <CategoryShelf {...shelves[0]} />}
      {newArrivals.length > 0 && <NewArrivals products={newArrivals} />}
      {shelves.slice(1).map((shelf) => <CategoryShelf key={shelf.category.id} {...shelf} />)}
      <Features />
      <Testimonials testimonials={testimonials} />
      <InstagramCta />
    </>
  );
}
