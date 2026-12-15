"use client";

import { useState, useTransition } from "react";
import { BadgeCheck, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateProfileAction } from "@/app/(shop)/users/actions";
import { formatMobile, fullNameOf } from "@/lib/account";
import { profileSchema, firstErrors } from "@/lib/account-validation";
import { JALALI_MONTHS, dateToJalali, jalaliMonthLength } from "@/lib/jalali";
import type { ProfileData } from "@/lib/server/account";
import { useAuth } from "@/lib/store";
import { toEn, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Field, inputClass } from "./address-form";
import { buttonClass } from "./ui";

type Draft = { firstName: string; lastName: string; email: string; nationalCode: string; jy: string; jm: string; jd: string };

export function ProfileForm({ profile, thisYear }: { profile: ProfileData; thisYear: number }) {
  const birth = profile.birthDate ? dateToJalali(profile.birthDate) : null;
  const [draft, setDraft] = useState<Draft>({
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    nationalCode: profile.nationalCode,
    jy: birth ? String(birth.jy) : "",
    jm: birth ? String(birth.jm) : "",
    jd: birth ? String(birth.jd) : "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  const set = (key: keyof Draft, value: string) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "", ...(key.startsWith("j") ? { birth: "" } : {}) }));
  };

  const years = Array.from({ length: 90 }, (_, i) => thisYear - 8 - i);
  const days = draft.jy && draft.jm ? jalaliMonthLength(Number(draft.jy), Number(draft.jm)) : 31;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const someBirth = draft.jy || draft.jm || draft.jd;
    if (someBirth && !(draft.jy && draft.jm && draft.jd)) {
      setErrors({ birth: "روز، ماه و سال تولد را کامل انتخاب کنید" });
      return;
    }
    const input = {
      firstName: draft.firstName,
      lastName: draft.lastName,
      email: draft.email,
      nationalCode: draft.nationalCode,
      birth: someBirth ? { jy: Number(draft.jy), jm: Number(draft.jm), jd: Math.min(Number(draft.jd), days) } : null,
    };
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error));
      return;
    }
    start(async () => {
      const res = await updateProfileAction(input);
      if (!res.ok) {
        setErrors(res.errors ?? {});
        toast.error(res.message);
        return;
      }
      const auth = useAuth.getState();
      if (auth.user) {
        const firstName = parsed.data.firstName;
        const lastName = parsed.data.lastName;
        auth.setUser({ ...auth.user, firstName, lastName, fullName: fullNameOf({ firstName, lastName }) });
      }
      toast.success(res.message);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label="نام" error={errors.firstName}>
        <input value={draft.firstName} onChange={(e) => set("firstName", e.target.value)} maxLength={60} autoComplete="given-name" aria-invalid={!!errors.firstName} className={inputClass(errors.firstName)} />
      </Field>
      <Field label="نام خانوادگی" error={errors.lastName}>
        <input value={draft.lastName} onChange={(e) => set("lastName", e.target.value)} maxLength={60} autoComplete="family-name" aria-invalid={!!errors.lastName} className={inputClass(errors.lastName)} />
      </Field>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-bold text-ink">شماره موبایل</span>
        <div className="flex h-13 items-center justify-between gap-3 rounded-2xl bg-sand/60 px-4">
          <span dir="ltr" className="text-sm font-black tracking-[0.14em] text-ink">
            {toFa(formatMobile(profile.phone))}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <BadgeCheck className="size-4" /> تایید شده
          </span>
        </div>
        <span className="text-xs text-muted-foreground">شماره‌ی ورود به حساب؛ برای تغییر آن با پشتیبانی تماس بگیرید.</span>
      </div>

      <Field label="ایمیل (اختیاری)" error={errors.email}>
        <input
          dir="ltr"
          type="email"
          value={draft.email}
          onChange={(e) => set("email", e.target.value)}
          maxLength={150}
          autoComplete="email"
          placeholder="name@example.com"
          aria-invalid={!!errors.email}
          className={cn(inputClass(errors.email), "text-start")}
        />
      </Field>

      <Field label="کد ملی (اختیاری)" error={errors.nationalCode} hint="برای صدور فاکتور رسمی به نام شما">
        <input
          dir="ltr"
          inputMode="numeric"
          maxLength={10}
          value={toFa(draft.nationalCode)}
          onChange={(e) => set("nationalCode", toEn(e.target.value).replace(/\D/g, "").slice(0, 10))}
          placeholder="۰۰۱۲۳۴۵۶۷۸"
          aria-invalid={!!errors.nationalCode}
          className={cn(inputClass(errors.nationalCode), "text-start tracking-[0.16em]")}
        />
      </Field>

      <div className="flex flex-col gap-2">
        <span id="birth-label" className="text-sm font-bold text-ink">
          تاریخ تولد (اختیاری)
        </span>
        <div className="grid grid-cols-[1fr_1.4fr_1.2fr] gap-2" role="group" aria-labelledby="birth-label">
          <BirthSelect label="روز" value={draft.jd} onChange={(v) => set("jd", v)} options={Array.from({ length: days }, (_, i) => ({ value: String(i + 1), label: toFa(i + 1) }))} invalid={!!errors.birth} />
          <BirthSelect label="ماه" value={draft.jm} onChange={(v) => set("jm", v)} options={JALALI_MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))} invalid={!!errors.birth} />
          <BirthSelect label="سال" value={draft.jy} onChange={(v) => set("jy", v)} options={years.map((y) => ({ value: String(y), label: toFa(y) }))} invalid={!!errors.birth} />
        </div>
        {errors.birth && <span className="text-xs font-semibold text-destructive">{errors.birth}</span>}
      </div>

      <div className="flex justify-end border-t border-dashed border-border pt-5 sm:col-span-2">
        <button type="submit" disabled={pending} className={cn(buttonClass.primary, "w-full sm:w-auto sm:min-w-48")}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" strokeWidth={3} />}
          ذخیره‌ی تغییرات
        </button>
      </div>
    </form>
  );
}

function BirthSelect({ label, value, onChange, options, invalid }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; invalid: boolean }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} aria-invalid={invalid} className={cn(inputClass(invalid ? "x" : undefined), "h-13! w-full justify-between px-3")}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent className="max-h-64 rounded-2xl" position="popper">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="rounded-xl py-2">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
