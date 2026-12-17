import Link from "next/link";
import { WalletCards } from "lucide-react";
import { installmentContact, paymentTerms } from "@/lib/payment";
import { getSiteInfo } from "@/lib/server/settings";

export async function Features() {
  const site = await getSiteInfo();
  const whatsapp = installmentContact(site.whatsapp.url);
  return (
    <section className="container-x scroll-mt-24 py-10 md:py-14" id="installments">
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-border bg-milk p-6 md:p-9">
        <div className="max-w-2xl">
          <h2 className="flex items-center gap-2 text-lg font-black text-coral-dark md:text-2xl">
            <WalletCards /> خرید قسطی با اسنپ‌پی
          </h2>
          <p className="mt-3 text-sm font-bold">{paymentTerms("snapppay", site)}{site.pricingPolicy === "cashDiscount" && ` · ${paymentTerms("card", site)}`}</p>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            در مرحله پرداخت، اسنپ‌پی را انتخاب و سفارش را ثبت کنید. پس از بررسی فروشگاه، لینک پرداخت در جزئیات سفارش شما قرار می‌گیرد.
            مبلغ نهایی را پیش از تأیید در اسنپ‌پی بررسی کنید.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm font-bold">
          <Link href="/products" className="rounded-full bg-coral px-5 py-3 text-white hover:bg-coral-dark">انتخاب محصول</Link>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-full bg-coral-soft px-5 py-3 text-coral-dark">هماهنگی در واتساپ</a>
          ) : <Link href="/contact" className="rounded-full bg-coral-soft px-5 py-3 text-coral-dark">تماس با فروشگاه</Link>}
        </div>
      </div>
    </section>
  );
}
