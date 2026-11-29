import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/catalog/catalog";

export const metadata: Metadata = {
  title: "همه محصولات",
  description: "لیست کامل محصولات ویهان شاپ با فیلتر دسته‌بندی، قیمت، جنس و رنگ و مرتب‌سازی حرفه‌ای.",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <Catalog />
    </Suspense>
  );
}
