import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <span className="pointer-events-none absolute -end-24 top-10 size-96 rounded-full bg-sand blur-3xl" />
      <span className="pointer-events-none absolute -start-24 bottom-0 size-96 rounded-full bg-coral-soft blur-3xl" />
      <div className="relative flex flex-col items-center">
        <Logo />
        <p className="mt-10 font-display text-[clamp(7rem,26vw,16rem)] leading-none text-coral">۴۰۴</p>
        <h1 className="text-2xl font-black text-ink md:text-4xl">این قفسه خالی است!</h1>
        <p className="mt-3 max-w-md text-sm leading-8 text-muted-foreground md:text-base">
          صفحه‌ای که دنبالش بودید پیدا نشد؛ اما کلی محصول دوست‌داشتنی در فروشگاه منتظر شماست.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-13 items-center gap-2 rounded-full bg-coral px-8 text-sm font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink">
            صفحه اصلی <ArrowLeft className="size-4" />
          </Link>
          <Link href="/products" className="inline-flex h-13 items-center rounded-full border-2 border-ink px-8 text-sm font-extrabold text-ink transition hover:bg-ink hover:text-white">
            همه محصولات
          </Link>
        </div>
      </div>
    </main>
  );
}
