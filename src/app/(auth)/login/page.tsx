import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { LoginVisual } from "@/components/auth/login-visual";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "ورود | ثبت‌نام" };

export default function LoginPage() {
  return (
    <main className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      <div className="relative flex flex-col overflow-hidden px-5 py-6 sm:px-10">
        <span className="pointer-events-none absolute -end-28 -top-28 size-80 rounded-full bg-sand blur-3xl" />
        <span className="pointer-events-none absolute -bottom-32 -start-24 size-80 rounded-full bg-coral-soft blur-3xl" />

        <div className="relative flex items-center justify-between">
          <Logo />
          <Link href="/" className="flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 bg-milk/70 px-4 text-sm font-bold text-ink transition hover:border-ink">
            <ArrowRight className="size-4" /> بازگشت به فروشگاه
          </Link>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[28rem] rounded-[2.5rem] bg-milk p-7 shadow-[0_40px_100px_-50px_rgba(31,25,21,0.55)] sm:p-10">
            <LoginForm />
          </div>
        </div>

        <p className="relative text-center text-xs text-muted-foreground">© ۱۴۰۵ ویهان شاپ — خانه و آشپزخانه‌ای زیبا با محصولات ما</p>
      </div>

      <LoginVisual />
    </main>
  );
}
