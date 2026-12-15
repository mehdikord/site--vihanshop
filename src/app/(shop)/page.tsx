import { Hero } from "@/components/home/hero";
import { MarqueeBand } from "@/components/home/marquee-band";
import { Categories } from "@/components/home/categories";
import { Bestsellers } from "@/components/home/bestsellers";
import { Deals } from "@/components/home/deals";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Features } from "@/components/home/features";
import { Testimonials } from "@/components/home/testimonials";
import { InstagramCta } from "@/components/home/instagram-cta";
import { getBestsellers, getCategories, getDeals, getNewArrivals, getTestimonials } from "@/lib/server/catalog";

export default async function HomePage() {
  const [categories, bestsellers, deals, newArrivals, testimonials] = await Promise.all([
    getCategories(),
    getBestsellers(10),
    getDeals(4),
    getNewArrivals(6),
    getTestimonials(),
  ]);

  return (
    <>
      <Hero />
      <MarqueeBand />
      <Categories categories={categories} />
      {bestsellers.length > 0 && <Bestsellers products={bestsellers} />}
      <Deals products={deals} />
      {newArrivals.length > 0 && <NewArrivals products={newArrivals} />}
      <Features />
      <Testimonials testimonials={testimonials} />
      <InstagramCta />
    </>
  );
}
