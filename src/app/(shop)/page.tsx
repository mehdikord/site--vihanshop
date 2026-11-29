import { Hero } from "@/components/home/hero";
import { MarqueeBand } from "@/components/home/marquee-band";
import { Categories } from "@/components/home/categories";
import { Bestsellers } from "@/components/home/bestsellers";
import { Deals } from "@/components/home/deals";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Features } from "@/components/home/features";
import { Testimonials } from "@/components/home/testimonials";
import { InstagramCta } from "@/components/home/instagram-cta";
import { getBestsellers, getDeals, getNewArrivals } from "@/lib/data/products";

export default function HomePage() {
  return (
    <>
      <Hero />
      <MarqueeBand />
      <Categories />
      <Bestsellers products={getBestsellers(10)} />
      <Deals products={getDeals(4)} />
      <NewArrivals products={getNewArrivals(6)} />
      <Features />
      <Testimonials />
      <InstagramCta />
    </>
  );
}
