import type { Metadata } from "next";
import { CartView } from "@/components/checkout/cart-view";

export const metadata: Metadata = { title: "سبد خرید" };

export default function CartPage() {
  return <CartView />;
}
