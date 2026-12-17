import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { SiteProvider } from "@/components/site-provider";
import { getBestsellers, getCategories } from "@/lib/server/catalog";
import { getSiteInfo } from "@/lib/server/settings";

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const [site, categories, suggestions] = await Promise.all([getSiteInfo(), getCategories(), getBestsellers(12)]);

  return (
    <SiteProvider site={site}>
      <Header categories={categories} />
      <main className="flex-1 pt-(--header-h)">{children}</main>
      <Footer site={site} categories={categories} />
      <CartDrawer suggestions={suggestions} />
    </SiteProvider>
  );
}
