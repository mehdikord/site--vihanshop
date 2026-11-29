"use client";

import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { OTPInputContext } from "input-otp";
import { ArrowLeft, Check, Loader2, LogOut, MessageSquareText, Pencil, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { InputOTP } from "@/components/ui/input-otp";
import { useAuth, useCart } from "@/lib/store";
import { toEn, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const OTP_LENGTH = 5;
const RESEND_SECONDS = 120;

function OtpSlot({ index, invalid }: { index: number; invalid: boolean }) {
  const ctx = useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = ctx?.slots[index] ?? {};
  return (
    <div
      className={cn(
        "relative grid h-16 w-full max-w-16 place-items-center rounded-2xl border-2 bg-cream text-3xl font-black text-ink transition-all sm:h-[4.5rem] sm:max-w-[4.5rem]",
        isActive ? "-translate-y-1 border-coral bg-milk shadow-lg shadow-coral/20" : "border-transparent",
        char && !isActive && "border-ink/10 bg-milk",
        invalid && "border-destructive/60 bg-destructive/5",
      )}
    >
      {char ? toFa(char) : <span className="size-2 rounded-full bg-ink/15" />}
      {hasFakeCaret && <span className="absolute h-8 w-0.5 animate-caret-blink rounded-full bg-coral" />}
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const scope = useRef<HTMLDivElement>(null);
  const phoneStored = useAuth((s) => s.phone);
  const login = useAuth((s) => s.login);
  const logout = useAuth((s) => s.logout);
  const hydrated = useCart((s) => s.hydrated);

  const [step, setStep] = useState<"phone" | "otp" | "done">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  // resend timer
  useEffect(() => {
    if (step !== "otp" || seconds <= 0) return;
    const id = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [step, seconds]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-step] > *", { y: 26, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity" });
      });
    },
    { dependencies: [step, hydrated, !!phoneStored], scope, revertOnUpdate: true },
  );

  const sendCode = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!/^09\d{9}$/.test(phone)) {
      setError("شماره موبایل را به‌صورت ۱۱ رقمی و با ۰۹ وارد کنید");
      return;
    }
    setError("");
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setOtp("");
      setSeconds(RESEND_SECONDS);
      setStep("otp");
      toast.success(`کد تایید به ${toFa(phone)} پیامک شد`, { description: "نسخه‌ی نمایشی: هر کد ۵ رقمی پذیرفته می‌شود." });
    }, 900);
  };

  const verify = (code: string) => {
    if (code.length !== OTP_LENGTH) {
      setError("کد تایید ۵ رقمی را کامل وارد کنید");
      return;
    }
    setError("");
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      login(phone);
      setStep("done");
      window.setTimeout(() => router.push("/"), 1600);
    }, 1000);
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  /* already signed in */
  if (hydrated && phoneStored && step !== "done") {
    return (
      <div ref={scope}>
        <div data-step className="flex flex-col items-center text-center">
          <span className="grid size-20 place-items-center rounded-full bg-sand text-ink">
            <ShieldCheck className="size-9" />
          </span>
          <h1 className="mt-6 text-3xl font-black text-ink">شما وارد حساب خود شده‌اید</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            شماره‌ی ثبت‌شده: <b dir="ltr" className="text-ink">{toFa(phoneStored)}</b>
          </p>
          <Link href="/products" className="mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink">
            ادامه‌ی خرید <ArrowLeft className="size-5" />
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              toast("از حساب کاربری خارج شدید");
            }}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink/10 text-sm font-bold text-ink transition hover:border-ink"
          >
            <LogOut className="size-4" /> خروج از حساب
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={scope}>
      {/* progress dots */}
      <div className="mb-8 flex items-center gap-2" aria-hidden="true">
        {["phone", "otp", "done"].map((s, i) => (
          <span
            key={s}
            className={cn(
              "h-2 rounded-full transition-all duration-500",
              step === s ? "w-10 bg-coral" : ["phone", "otp", "done"].indexOf(step) > i ? "w-5 bg-ink" : "w-5 bg-ink/10",
            )}
          />
        ))}
      </div>

      {step === "phone" && (
        <form data-step onSubmit={sendCode} noValidate className="flex flex-col">
          <span className="grid size-16 place-items-center rounded-3xl bg-coral-soft text-coral">
            <Smartphone className="size-8" />
          </span>
          <h1 className="mt-6 text-[clamp(1.9rem,4vw,2.6rem)] font-black leading-tight tracking-tight text-ink">ورود یا ثبت‌نام</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground md:text-base">
            سلام! برای ورود به ویهان شاپ، شماره موبایل خود را وارد کنید تا کد تایید برایتان پیامک شود.
          </p>

          <label htmlFor="phone" className="mt-8 text-sm font-bold text-ink">
            شماره موبایل
          </label>
          <div
            dir="ltr"
            className={cn(
              "mt-2 flex h-16 items-center gap-3 rounded-2xl border-2 bg-cream px-4 transition focus-within:border-coral focus-within:bg-milk focus-within:ring-4 focus-within:ring-coral/15",
              error ? "border-destructive/60" : "border-transparent",
            )}
          >
            <span className="flex items-center gap-2 border-r border-ink/10 pr-3 text-sm font-bold text-muted-foreground">
              <span aria-hidden="true" className="flex h-4 w-6 flex-col overflow-hidden rounded-[3px] ring-1 ring-black/10"><span className="flex-1 bg-[#239f40]" /><span className="flex-1 bg-milk" /><span className="flex-1 bg-[#da0000]" /></span> +۹۸
            </span>
            <input
              id="phone"
              autoFocus
              inputMode="numeric"
              autoComplete="tel"
              maxLength={11}
              value={toFa(phone)}
              onChange={(e) => {
                setPhone(toEn(e.target.value).replace(/\D/g, "").slice(0, 11));
                setError("");
              }}
              placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
              aria-invalid={!!error}
              aria-describedby="phone-error"
              className="h-full min-w-0 flex-1 bg-transparent text-xl font-extrabold tracking-[0.18em] text-ink outline-none placeholder:font-medium placeholder:tracking-normal placeholder:text-muted-foreground/60"
            />
            {/^09\d{9}$/.test(phone) && (
              <span className="grid size-7 place-items-center rounded-full bg-ink text-white">
                <Check className="size-4" strokeWidth={3} />
              </span>
            )}
          </div>
          <p id="phone-error" className="mt-2 min-h-5 text-xs font-semibold text-destructive">
            {error}
          </p>

          <button
            type="submit"
            disabled={loading}
            className="group mt-3 flex h-15 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink disabled:opacity-80"
          >
            {loading ? <Loader2 className="size-5 animate-spin" /> : null}
            {loading ? "در حال ارسال کد…" : "دریافت کد تایید"}
            {!loading && <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />}
          </button>

          <p className="mt-6 text-center text-xs leading-6 text-muted-foreground">
            ورود شما به معنای پذیرش <span className="font-bold text-ink">قوانین و مقررات</span> و{" "}
            <span className="font-bold text-ink">حریم خصوصی</span> ویهان شاپ است.
          </p>
        </form>
      )}

      {step === "otp" && (
        <form
          data-step
          onSubmit={(e) => {
            e.preventDefault();
            verify(otp);
          }}
          noValidate
          className="flex flex-col"
        >
          <span className="grid size-16 place-items-center rounded-3xl bg-sand text-ink">
            <MessageSquareText className="size-8" />
          </span>
          <h1 className="mt-6 text-[clamp(1.9rem,4vw,2.6rem)] font-black leading-tight tracking-tight text-ink">کد تایید را وارد کنید</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm leading-7 text-muted-foreground md:text-base">
            کد ۵ رقمی به شماره‌ی
            <b dir="ltr" className="text-ink">
              {toFa(phone)}
            </b>
            پیامک شد.
            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setError("");
              }}
              className="inline-flex items-center gap-1 text-sm font-bold text-coral hover:underline"
            >
              <Pencil className="size-3.5" /> ویرایش شماره
            </button>
          </p>

          <div className="mt-8" dir="ltr">
            <InputOTP
              maxLength={OTP_LENGTH}
              value={otp}
              autoFocus
              inputMode="numeric"
              pattern="^[0-9۰-۹]*$"
              pasteTransformer={(v) => toEn(v).replace(/\D/g, "")}
              onChange={(v) => {
                setOtp(toEn(v));
                setError("");
              }}
              onComplete={(v) => verify(toEn(v))}
              containerClassName="w-full justify-between gap-2 sm:gap-3"
              aria-label="کد تایید"
            >
              {Array.from({ length: OTP_LENGTH }, (_, i) => (
                <OtpSlot key={i} index={i} invalid={!!error} />
              ))}
            </InputOTP>
          </div>
          <p className="mt-2 min-h-5 text-xs font-semibold text-destructive">{error}</p>

          <div className="mt-2 flex items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm">
            {seconds > 0 ? (
              <>
                <span className="text-muted-foreground">ارسال مجدد کد تا</span>
                <span dir="ltr" className="font-black tabular-nums text-ink">
                  {toFa(mm)}:{toFa(ss)}
                </span>
              </>
            ) : (
              <>
                <span className="text-muted-foreground">کد را دریافت نکردید؟</span>
                <button type="button" onClick={() => sendCode()} className="inline-flex items-center gap-1.5 font-extrabold text-coral hover:underline">
                  <RefreshCw className="size-4" /> ارسال مجدد
                </button>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex h-15 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink disabled:opacity-80"
          >
            {loading ? <Loader2 className="size-5 animate-spin" /> : <ShieldCheck className="size-5" />}
            {loading ? "در حال بررسی…" : "تایید و ورود"}
          </button>

          <p className="mt-5 rounded-2xl border border-dashed border-ink/40 bg-sand/50 px-4 py-3 text-center text-xs font-semibold leading-6 text-ink">
            نسخه‌ی نمایشی: پیامکی ارسال نمی‌شود و هر کد ۵ رقمی (مثلاً ۱۲۳۴۵) پذیرفته می‌شود.
          </p>
        </form>
      )}

      {step === "done" && (
        <div data-step className="flex flex-col items-center py-6 text-center">
          <span className="relative grid size-28 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-coral/25" />
            <span className="relative grid size-28 place-items-center rounded-full bg-coral text-white shadow-2xl shadow-coral/40">
              <Check className="size-14" strokeWidth={3} />
            </span>
          </span>
          <h1 className="mt-8 text-3xl font-black text-ink">خوش آمدید!</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">ورود شما با موفقیت انجام شد؛ در حال انتقال به فروشگاه…</p>
        </div>
      )}
    </div>
  );
}
