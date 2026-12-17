"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, LogIn, Phone, KeyRound } from "lucide-react";
import { inputClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { loginAction, type LoginState } from "../auth-actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-8 space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />

      {state?.error && (
        <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/[0.06] px-4 py-3 text-sm font-semibold text-destructive">
          {state.error}
        </div>
      )}

      <label className="block">
        <span className="mb-1.5 block text-[0.8rem] font-bold text-ink/85">شماره موبایل</span>
        <span className="relative block">
          <Phone className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="phone"
            defaultValue={state?.phone ?? ""}
            dir="ltr"
            inputMode="numeric"
            autoComplete="username"
            maxLength={11}
            required
            autoFocus
            placeholder="09xxxxxxxxx"
            className={cn(inputClass, "h-12 ps-10 text-start tracking-[0.2em]")}
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-[0.8rem] font-bold text-ink/85">رمز عبور</span>
        <span className="relative block">
          <KeyRound className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="password"
            type={show ? "text" : "password"}
            dir="ltr"
            autoComplete="current-password"
            required
            className={cn(inputClass, "h-12 pe-11 ps-10 text-start")}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}
            className="absolute end-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-ink/5 hover:text-ink"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink/80">
        <input type="checkbox" name="remember" className="size-4 rounded accent-coral" />
        مرا به خاطر بسپار (۳۰ روز)
      </label>

      <button
        type="submit"
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-coral text-[0.95rem] font-extrabold text-white shadow-[0_14px_30px_-14px_rgba(80,114,89,0.8)] transition hover:bg-coral-dark disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-5 animate-spin" /> : <LogIn className="size-5" />}
        ورود به پنل
      </button>
    </form>
  );
}
