"use client";

import { useContext, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { OTPInputContext } from "input-otp";
import { ArrowLeft, Check, KeyRound, Loader2, MessageSquareText, Pencil, RefreshCw, ShieldCheck, Smartphone, UserRound } from "lucide-react";
import { toast } from "sonner";
import { InputOTP } from "@/components/ui/input-otp";
import { completeNameAction, requestOtpAction, verifyOtpAction } from "@/app/(shop)/_actions/auth";
import { formatMobile, greetingName } from "@/lib/account";
import { useAuth, useWishlist } from "@/lib/store";
import { toEn, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const OTP_LENGTH = 6;
type Step = "phone" | "otp" | "name" | "done";
const STEPS: Step[] = ["phone", "otp", "name", "done"];

function OtpSlot({ index, invalid }: { index: number; invalid: boolean }) {
  const ctx = useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = ctx?.slots[index] ?? {};
  return (
    <div
      className={cn(
        "relative grid aspect-[4/5] w-full max-w-14 place-items-center rounded-2xl border-2 bg-cream text-2xl font-black text-ink transition-all sm:max-w-16 sm:text-3xl",
        isActive ? "-translate-y-1 border-coral bg-milk shadow-lg shadow-coral/20" : "border-transparent",
        char && !isActive && "border-ink/10 bg-milk",
        invalid && "border-destructive/60 bg-destructive/5",
      )}
    >
      {char ? toFa(char) : <span className="size-2 rounded-full bg-ink/15" />}
      {hasFakeCaret && <span className="absolute h-7 w-0.5 animate-caret-blink rounded-full bg-coral" />}
    </div>
  );
}

export function LoginForm({ next, signedIn = false }: { next: string; signedIn?: boolean }) {
  const router = useRouter();
  // only the state when the page opened counts (see LoginGate)
  const [alreadySignedIn] = useState(signedIn);
  useEffect(() => {
    if (alreadySignedIn) router.replace(next);
  }, [alreadySignedIn, next, router]);
  const scope = useRef<HTMLDivElement>(null);
  const setUser = useAuth((s) => s.setUser);

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [registered, setRegistered] = useState(false);
  const [hint, setHint] = useState<string | undefined>();
  const [name, setName] = useState({ firstName: "", lastName: "" });
  const [nameErrors, setNameErrors] = useState<Record<string, string>>({});
  const [redirectTo, setRedirectTo] = useState(next);
  const [welcome, setWelcome] = useState("");
  const [pending, startTransition] = useTransition();

  // resend countdown
  useEffect(() => {
    if (step !== "otp" || seconds <= 0) return;
    const id = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [step, seconds]);

  // keep the cursor in the code field (after the step changes and after a wrong code)
  useEffect(() => {
    if (step !== "otp" || pending) return;
    const id = window.setTimeout(() => scope.current?.querySelector<HTMLInputElement>("input[data-input-otp]")?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [step, pending]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-step] > *", { y: 26, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity" });
      });
    },
    { dependencies: [step], scope, revertOnUpdate: true },
  );

  const finish = (to: string, message: string) => {
    setWelcome(message);
    setStep("done");
    window.setTimeout(() => router.replace(to), 1300);
  };

  const sendCode = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!/^09\d{9}$/.test(phone)) {
      setError("شماره موبایل را به‌صورت ۱۱ رقمی و با ۰۹ وارد کنید");
      return;
    }
    setError("");
    startTransition(async () => {
      const res = await requestOtpAction({ phone });
      if (!res.ok || !res.data) {
        setError(res.message ?? "ارسال کد ممکن نشد");
        return;
      }
      setOtp("");
      setSeconds(res.data.resendIn);
      setRegistered(res.data.registered);
      setHint(res.data.hint);
      setStep("otp");
      if (!res.data.hint) toast.success(`کد تایید به ${toFa(formatMobile(phone))} پیامک شد`);
    });
  };

  const verify = (code: string) => {
    if (code.length !== OTP_LENGTH) {
      setError("کد تایید ۶ رقمی را کامل وارد کنید");
      return;
    }
    setError("");
    startTransition(async () => {
      const res = await verifyOtpAction({ phone, code, wishlist: useWishlist.getState().ids, next });
      if (!res.ok) {
        setError(res.message);
        setOtp("");
        if (res.errors?.expired) setSeconds(0);
        return;
      }
      if (!res.data) return;
      const { user, needsName, redirectTo: to } = res.data;
      setUser(user);
      setRedirectTo(to);
      if (needsName) {
        setName({ firstName: user.firstName, lastName: user.lastName });
        setStep("name");
        return;
      }
      finish(to, `${greetingName(user)} عزیز، خوش برگشتید!`);
    });
  };

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await completeNameAction(name);
      if (!res.ok) {
        setNameErrors(res.errors ?? {});
        if (!res.errors) toast.error(res.message);
        return;
      }
      if (!res.data) return;
      setUser(res.data);
      finish(redirectTo, `${greetingName(res.data)} عزیز، به خانواده‌ی ویهان خوش آمدید!`);
    });
  };

  if (alreadySignedIn) {
    return (
      <div className="flex flex-col items-center py-10 text-center" role="status">
        <Loader2 className="size-8 animate-spin text-coral" />
        <p className="mt-4 text-sm font-bold text-ink">شما وارد حساب خود شده‌اید؛ در حال انتقال…</p>
      </div>
    );
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const stepIndex = STEPS.indexOf(step);

  return (
    <div ref={scope}>
      {/* progress */}
      <div className="mb-8 flex items-center gap-2" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} className={cn("h-2 rounded-full transition-all duration-500", step === s ? "w-10 bg-coral" : stepIndex > i ? "w-5 bg-ink" : "w-5 bg-ink/10")} />
        ))}
      </div>

      {step === "phone" && (
        <form data-step onSubmit={sendCode} noValidate className="flex flex-col">
          <span className="grid size-16 place-items-center rounded-3xl bg-coral-soft text-coral">
            <Smartphone className="size-8" />
          </span>
          <h1 className="mt-6 text-[clamp(1.9rem,4vw,2.6rem)] font-black leading-tight tracking-tight text-ink">ورود یا ثبت‌نام</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground md:text-base">
            شماره موبایل خود را وارد کنید؛ اگر حساب ندارید، با همین شماره برایتان ساخته می‌شود.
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
              <span aria-hidden="true" className="flex h-4 w-6 flex-col overflow-hidden rounded-[3px] ring-1 ring-black/10">
                <span className="flex-1 bg-[#239f40]" />
                <span className="flex-1 bg-milk" />
                <span className="flex-1 bg-[#da0000]" />
              </span>
              +۹۸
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
              className="h-full min-w-0 flex-1 bg-transparent text-lg font-extrabold tracking-[0.16em] text-ink outline-none placeholder:font-medium placeholder:tracking-normal placeholder:text-muted-foreground/60 sm:text-xl"
            />
            {/^09\d{9}$/.test(phone) && (
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-white">
                <Check className="size-4" strokeWidth={3} />
              </span>
            )}
          </div>
          <p id="phone-error" role="alert" className="mt-2 min-h-5 text-xs font-semibold text-destructive">
            {error}
          </p>

          <button
            type="submit"
            disabled={pending}
            className="group mt-3 flex h-15 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink active:scale-[0.98] disabled:opacity-80"
          >
            {pending ? <Loader2 className="size-5 animate-spin" /> : null}
            {pending ? "در حال ارسال کد…" : "دریافت کد تایید"}
            {!pending && <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />}
          </button>

          <p className="mt-6 text-center text-xs leading-6 text-muted-foreground">
            ورود شما به معنای پذیرش <span className="font-bold text-ink">قوانین و مقررات</span> و <span className="font-bold text-ink">حریم خصوصی</span> ویهان شاپ است.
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
          <h1 className="mt-6 text-[clamp(1.9rem,4vw,2.6rem)] font-black leading-tight tracking-tight text-ink">
            {registered ? "خوش برگشتید!" : "کد تایید را وارد کنید"}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm leading-7 text-muted-foreground md:text-base">
            کد ۶ رقمی به شماره‌ی
            <b dir="ltr" className="text-ink">
              {toFa(formatMobile(phone))}
            </b>
            ارسال شد.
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
              autoComplete="one-time-code"
              pattern="^[0-9۰-۹]*$"
              pasteTransformer={(v) => toEn(v).replace(/\D/g, "")}
              onChange={(v) => {
                setOtp(toEn(v));
                setError("");
              }}
              onComplete={(v: string) => verify(toEn(v))}
              disabled={pending}
              containerClassName="w-full justify-between gap-1.5 sm:gap-2.5"
              aria-label="کد تایید"
            >
              {Array.from({ length: OTP_LENGTH }, (_, i) => (
                <OtpSlot key={i} index={i} invalid={!!error} />
              ))}
            </InputOTP>
          </div>
          <p role="alert" className="mt-2 min-h-5 text-xs font-semibold text-destructive">
            {error}
          </p>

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
                <button type="button" disabled={pending} onClick={() => sendCode()} className="inline-flex items-center gap-1.5 font-extrabold text-coral hover:underline">
                  <RefreshCw className="size-4" /> ارسال مجدد
                </button>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="mt-5 flex h-15 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink active:scale-[0.98] disabled:opacity-80"
          >
            {pending ? <Loader2 className="size-5 animate-spin" /> : <ShieldCheck className="size-5" />}
            {pending ? "در حال بررسی…" : "تایید و ورود"}
          </button>

          {hint && (
            <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-dashed border-ink/30 bg-sand/50 px-4 py-3 text-xs font-semibold leading-6 text-ink">
              <KeyRound className="mt-0.5 size-4 shrink-0 text-coral" />
              <span>
                ارسال پیامک فعلاً غیرفعال است؛ کد ورود{" "}
                <button type="button" onClick={() => verify(hint)} className="font-black tracking-widest text-coral underline-offset-4 hover:underline">
                  {toFa(hint)}
                </button>{" "}
                را وارد کنید.
              </span>
            </p>
          )}
        </form>
      )}

      {step === "name" && (
        <form data-step onSubmit={saveName} noValidate className="flex flex-col">
          <span className="grid size-16 place-items-center rounded-3xl bg-coral-soft text-coral">
            <UserRound className="size-8" />
          </span>
          <h1 className="mt-6 text-[clamp(1.9rem,4vw,2.6rem)] font-black leading-tight tracking-tight text-ink">یک قدم تا پایان!</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground md:text-base">حساب شما ساخته شد. نام‌تان را بنویسید تا سفارش‌ها و فاکتورها به نام خودتان ثبت شوند.</p>

          <div className="mt-7 grid gap-4">
            {(
              [
                ["firstName", "نام", "مثلاً سارا", "given-name"],
                ["lastName", "نام خانوادگی", "مثلاً محمدی", "family-name"],
              ] as const
            ).map(([key, label, placeholder, autoComplete], i) => (
              <label key={key} className="flex flex-col gap-2">
                <span className="text-sm font-bold text-ink">{label}</span>
                <input
                  autoFocus={i === 0}
                  value={name[key]}
                  onChange={(e) => {
                    setName((n) => ({ ...n, [key]: e.target.value }));
                    setNameErrors((er) => ({ ...er, [key]: "" }));
                  }}
                  maxLength={60}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  aria-invalid={!!nameErrors[key]}
                  className={cn(
                    "h-14 rounded-2xl border-2 bg-cream px-4 text-base font-bold text-ink outline-none transition placeholder:font-normal placeholder:text-muted-foreground/70 focus:border-coral focus:bg-milk focus:ring-4 focus:ring-coral/15",
                    nameErrors[key] ? "border-destructive/60 bg-destructive/5" : "border-transparent",
                  )}
                />
                {nameErrors[key] && <span className="text-xs font-semibold text-destructive">{nameErrors[key]}</span>}
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="group mt-7 flex h-15 items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink active:scale-[0.98] disabled:opacity-80"
          >
            {pending ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" strokeWidth={3} />}
            ذخیره و ورود به حساب
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => finish(redirectTo, "به ویهان شاپ خوش آمدید!")}
            className="mt-2 flex h-12 items-center justify-center rounded-full text-sm font-bold text-muted-foreground transition hover:text-ink"
          >
            بعداً تکمیل می‌کنم
          </button>
        </form>
      )}

      {step === "done" && (
        <div data-step className="flex flex-col items-center py-6 text-center" role="status">
          <span className="relative grid size-28 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-coral/25" />
            <span className="relative grid size-28 place-items-center rounded-full bg-coral text-white shadow-2xl shadow-coral/40">
              <Check className="size-14" strokeWidth={3} />
            </span>
          </span>
          <h1 className="mt-8 text-3xl font-black text-ink">{welcome || "خوش آمدید!"}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm leading-7 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> در حال انتقال…
          </p>
        </div>
      )}
    </div>
  );
}
