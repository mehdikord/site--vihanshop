import type { Metadata } from "next";
import { CartView } from "@/components/checkout/cart-view";
import { getBestsellers } from "@/lib/server/catalog";

export const metadata: Metadata = { title: "سبد خرید", robots: { index: false } };

export default async function CartPage() {
  const picks = await getBestsellers(8);
  return <CartView picks={picks} />;
}
