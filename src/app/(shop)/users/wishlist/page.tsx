import type { Metadata } from "next";
import { PageTitle } from "@/components/account/ui";
import { WishlistGrid } from "@/components/account/wishlist-grid";
import { getWishlistProducts } from "@/lib/server/account";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها" };
// per-customer page (session + live data)
export const instant = false;

export default async function WishlistPage() {
  const user = await requireUser("/users/wishlist");
  const products = await getWishlistProducts(user.id);
  return (
    <>
      <PageTitle title="علاقه‌مندی‌ها" description="کالاهایی که پسندیده‌اید، روی همه‌ی دستگاه‌هایتان در دسترس است." />
      <WishlistGrid products={products} />
    </>
  );
}
