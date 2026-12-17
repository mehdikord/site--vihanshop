/** Storefront data shapes (plain, serializable — produced by src/lib/server/catalog.ts). */

export type ProductColor = { name: string; hex: string };

/** What a product card / carousel needs. */
export type ProductSummary = {
  id: number;
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  /** original price in Toman */
  price: number;
  /** discount percent (0 = none) */
  discount: number;
  finalPrice: number;
  images: string[];
  material: string;
  color: ProductColor | null;
  short: string;
  rating: number;
  reviewCount: number;
  sold: number;
  stock: number;
  isNew: boolean;
  isBestseller: boolean;
  isSample: boolean;
  isDeal: boolean;
  dealEndsAt: string | null;
  createdAt: string;
};

/** Full product page data. */
export type Product = ProductSummary & {
  /** sanitized HTML */
  description: string;
  features: string[];
  specs: { label: string; value: string }[];
  brand: { name: string; slug: string } | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

export type CategoryItem = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  image: string;
  tone: string;
  /** published products in this category and its sub categories */
  productCount: number;
  /** Active descendants in display order; direct children have depth 1. */
  children: { slug: string; name: string; productCount: number; depth: number }[];
};

export type Review = {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
  reply: string | null;
};

export type Testimonial = {
  name: string;
  city: string;
  rating: number;
  text: string;
  product: string;
  tone: string;
};

export type ShippingOption = { id: string; title: string; desc: string; price: number; eta: string };

/** Snapshot of a product kept inside the cart (refreshed from the server on load). */
export type CartProduct = Pick<ProductSummary, "id" | "slug" | "name" | "categoryName" | "price" | "discount" | "finalPrice" | "stock"> & {
  image: string;
};

export function toCartProduct(p: ProductSummary): CartProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    categoryName: p.categoryName,
    price: p.price,
    discount: p.discount,
    finalPrice: p.finalPrice,
    stock: p.stock,
    image: p.images[0] ?? "",
  };
}
