import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { LoginVisual } from "@/components/auth/login-visual";
import { Logo } from "@/components/layout/logo";
import { safeNext } from "@/lib/account";
import { getCurrentUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "ورود | ثبت‌نام", robots: { index: false } };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[1fr_1.05fr]">
      <div className="relative flex flex-col overflow-hidden px-5 py-6 sm:px-10">
        <span className="pointer-events-none absolute -end-28 -top-28 size-80 rounded-full bg-sand blur-3xl" />
        <span className="pointer-events-none absolute -bottom-32 -start-24 size-80 rounded-full bg-coral-soft blur-3xl" />

        <div className="relative flex items-center justify-between">
          <Logo />
          <Link href="/" className="flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 bg-milk/70 px-4 text-sm font-bold text-ink transition hover:border-ink">
            <ArrowRight className="size-4" /> <span className="hidden sm:inline">بازگشت به</span> فروشگاه
          </Link>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[28rem] rounded-[2.5rem] bg-milk p-7 shadow-[0_40px_100px_-50px_rgba(31,25,21,0.55)] sm:p-10">
            <Suspense fallback={<FormSkeleton />}>
              <LoginGate searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <p className="relative text-center text-xs text-muted-foreground">© ۱۴۰۵ ویهان شاپ — خانه و آشپزخانه‌ای زیبا با محصولات ما</p>
      </div>

      <LoginVisual />
    </main>
  );
}

/**
 * Signed-in visitors are sent on to where they wanted to go. The form decides that from
 * the state on first render only: signing in sets the cookie and re-renders this page,
 * and the new customer must still be able to finish the "name" step.
 */
async function LoginGate({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const raw = (await searchParams).next;
  const next = safeNext(Array.isArray(raw) ? raw[0] : raw);
  const user = await getCurrentUser();
  return <LoginForm next={next} signedIn={!!user} />;
}

function FormSkeleton() {
  return (
    <div aria-busy="true">
      <div className="mb-8 flex gap-2">
        <span className="h-2 w-10 rounded-full bg-coral/40" />
        <span className="h-2 w-5 rounded-full bg-ink/10" />
        <span className="h-2 w-5 rounded-full bg-ink/10" />
      </div>
      <div className="size-16 animate-pulse rounded-3xl bg-coral-soft" />
      <div className="mt-6 h-10 w-3/4 animate-pulse rounded-xl bg-muted" />
      <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
      <div className="mt-10 h-16 animate-pulse rounded-2xl bg-cream" />
      <div className="mt-8 h-15 animate-pulse rounded-full bg-coral/30" />
    </div>
  );
}
