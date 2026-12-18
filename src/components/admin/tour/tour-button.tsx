"use client";

import { useState } from "react";
import { Compass, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { runTour, type TourStep } from "./engine";
import { dashboardTour } from "./tours/dashboard";
import { shippingTour, ordersTour } from "./tours/sales";
import { categoriesTour, brandsTour, attributesTour } from "./tours/catalog";
import { productsTour, newProductTour } from "./tours/products";
import { postsTour, newPostTour, postCategoriesTour, testimonialsTour } from "./tours/content";
import { messagesTour, reviewsTour } from "./tours/inbox";
import { mediaTour } from "./tours/media";
import { managersTour, settingsTour, profileTour } from "./tours/system";
import "driver.js/dist/driver.css";
import "./tour.css";

const TOURS = {
  dashboard: dashboardTour,
  shipping: shippingTour,
  orders: ordersTour,
  categories: categoriesTour,
  brands: brandsTour,
  attributes: attributesTour,
  products: productsTour,
  newProduct: newProductTour,
  posts: postsTour,
  newPost: newPostTour,
  postCategories: postCategoriesTour,
  testimonials: testimonialsTour,
  messages: messagesTour,
  reviews: reviewsTour,
  media: mediaTour,
  managers: managersTour,
  settings: settingsTour,
  profile: profileTour,
} satisfies Record<string, TourStep[]>;

export type TourId = keyof typeof TOURS;

export function TourButton({ tour }: { tour: TourId }) {
  const [loading, setLoading] = useState(false);
  async function start() {
    setLoading(true);
    try {
      await runTour(TOURS[tour]);
    } catch {
      toast.error("راهنما بارگیری نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <button type="button" data-tour="tour-button" aria-label="مشاهده راهنما" aria-busy={loading} disabled={loading} onClick={start}
      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[linear-gradient(135deg,#5B8DF6,#2F62E6)] px-4 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_8px_20px_-10px_rgba(47,98,230,.85)] transition hover:brightness-[1.08] focus-visible:ring-4 focus-visible:ring-blue-500/35 focus-visible:outline-none active:scale-[.98]">
      {loading ? <Loader2 className="size-4 animate-spin" /> : <Compass className="size-4" />} مشاهده راهنما
    </button>
  );
}
