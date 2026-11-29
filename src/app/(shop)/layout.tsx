import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import ClickSpark from "@/components/reactbits/ClickSpark";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <ClickSpark sparkColor={["#f4502c", "#ff9a6c", "#1f1915"]} sparkSize={11} sparkRadius={22} sparkCount={8} duration={450} className="!h-auto flex-1">
        <main className="pt-(--header-h)">{children}</main>
      </ClickSpark>
      <Footer />
    </>
  );
}
