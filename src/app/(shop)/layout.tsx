import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { SiteProvider } from "@/components/site-provider";
import { getBestsellers, getCategories } from "@/lib/server/catalog";
import { getSiteInfo } from "@/lib/server/settings";

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const [site, categories, suggestions] = await Promise.all([getSiteInfo(), getCategories(), getBestsellers(12)]);

  return (
    <SiteProvider site={site}>
      <Header categories={categories} />
      <ClickSpark sparkColor={["#f4502c", "#ff9a6c", "#1f1915"]} sparkSize={11} sparkRadius={22} sparkCount={8} duration={450} className="!h-auto flex-1">
        <main className="pt-(--header-h)">{children}</main>
      </ClickSpark>
      <Footer site={site} categories={categories} />
      <CartDrawer suggestions={suggestions} />
    </SiteProvider>
  );
}
