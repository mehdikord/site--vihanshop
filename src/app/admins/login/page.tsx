import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/layout/logo";
import { getCurrentAdmin } from "@/lib/server/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "ورود به پنل مدیریت" };
// per-request admin page (session + live data)
export const instant = false;

async function LoginGate({ searchParams }: { searchParams: PageProps<"/admins/login">["searchParams"] }) {
  if (await getCurrentAdmin()) redirect("/admins");
  const next = (await searchParams).next;
  return <LoginForm next={typeof next === "string" ? next : ""} />;
}

export default function AdminLoginPage({ searchParams }: PageProps<"/admins/login">) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[1fr_minmax(0,34rem)]">
      {/* form side */}
      <div className="relative flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3">
            <LogoMark className="size-12" />
            <div>
              <p className="font-display text-2xl leading-tight text-ink">
                ویهان<span className="text-coral"> شاپ</span>
              </p>
              <p className="text-xs font-semibold text-muted-foreground">پنل مدیریت فروشگاه</p>
            </div>
          </div>

          <h1 className="mt-10 text-2xl font-black text-ink">ورود به پنل مدیریت</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">برای ورود، شماره موبایل و رمز عبور خود را وارد کنید.</p>

          <Suspense fallback={<div className="mt-8 h-72 animate-pulse rounded-2xl bg-white/60" />}>
            <LoginGate searchParams={searchParams} />
          </Suspense>

          <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-coral" />
            ارتباط شما امن است و نشست‌ها پس از مدتی بی‌فعالیتی منقضی می‌شوند.
          </p>
        </div>
      </div>

      {/* brand side */}
      <aside className="relative hidden overflow-hidden bg-ink lg:block">
        <span className="absolute -start-24 -top-24 size-96 rounded-full bg-coral/50 blur-[110px]" />
        <span className="absolute -bottom-32 end-0 size-[28rem] rounded-full bg-apricot/25 blur-[120px]" />
        <span className="bg-dots absolute inset-0 opacity-30 invert" />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <span className="grid size-12 place-items-center rounded-2xl bg-white/10">
            <LockKeyhole className="size-5 text-apricot" />
          </span>
          <div>
            <p className="font-display text-5xl leading-[1.25]">
              همه‌چیز فروشگاه،
              <br />
              <span className="text-coral">در یک نگاه.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-cream/65">
              محصولات، سفارش‌ها، رسانه‌ها و محتوای سایت را از همین‌جا مدیریت کنید؛ تغییرات بلافاصله روی فروشگاه دیده می‌شوند.
            </p>
          </div>
          <p className="text-xs text-cream/40">© ویهان شاپ</p>
        </div>
      </aside>
    </main>
  );
}
