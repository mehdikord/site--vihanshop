"use client";

import * as React from "react";
import { Clock, Loader2, Plus, Save, X } from "lucide-react";
import { useAction } from "@/components/admin/controls";
import { Button, Card, CardHeader, Field, Input, NativeSelect, Textarea } from "@/components/admin/ui";
import { formatNumber, toEn } from "@/lib/format";
import type { SettingGroup, Settings } from "@/lib/settings";
import { pricingPolicies } from "@/lib/payment";
import { cn } from "@/lib/utils";
import { saveSettingsAction } from "./actions";

const SECTIONS: { id: SettingGroup; label: string }[] = [
  { id: "general", label: "فروشگاه" },
  { id: "contact", label: "تماس و آدرس" },
  { id: "social", label: "شبکه‌های اجتماعی" },
  { id: "shop", label: "فروش و پرداخت" },
];

const digits = (v: string) => toEn(v).replace(/\D/g, "");

/** One card per settings group, each saved independently. */
function useGroup<K extends SettingGroup>(group: K, initial: Settings[K]) {
  const [value, setValue] = React.useState(initial);
  const [dirty, setDirty] = React.useState(false);
  const action = useAction();
  const set = <F extends keyof Settings[K]>(field: F, v: Settings[K][F]) => {
    setValue((x) => ({ ...x, [field]: v }));
    setDirty(true);
    action.clearError(String(field));
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    action.run(() => saveSettingsAction(group, value), { onSuccess: () => setDirty(false) });
  };
  return { value, set, save, dirty, ...action };
}

function SaveBar({ tour, pending, dirty }: { tour: string; pending: boolean; dirty: boolean }) {
  return (
    <div data-tour={tour} className="flex items-center justify-end gap-3 border-t border-border/70 bg-cream/30 px-5 py-3">
      {dirty && <span className="text-xs font-semibold text-amber-700">تغییرات ذخیره نشده</span>}
      <Button type="submit" disabled={pending || !dirty}>
        {pending ? <Loader2 className="animate-spin" /> : <Save />}
        ذخیره
      </Button>
    </div>
  );
}

export function SettingsForms({ initial }: { initial: Settings }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[12rem_1fr]">
      <nav data-tour="settings-nav" className="sticky top-20 hidden space-y-1 lg:block" aria-label="بخش‌های تنظیمات">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="block rounded-xl px-3 py-2 text-sm font-bold text-ink/70 transition hover:bg-white hover:text-ink">
            {s.label}
          </a>
        ))}
      </nav>
      <div className="min-w-0 space-y-6">
        <GeneralForm initial={initial.general} />
        <ContactForm initial={initial.contact} />
        <SocialForm initial={initial.social} />
        <ShopForm initial={initial.shop} />
      </div>
    </div>
  );
}

function GeneralForm({ initial }: { initial: Settings["general"] }) {
  const g = useGroup("general", initial);
  return (
    <Card id="general" className="scroll-mt-24">
      <CardHeader tour="settings-general" title="اطلاعات فروشگاه" description="در سربرگ، پانویس، عنوان صفحات و نتایج جستجو استفاده می‌شود." />
      <form onSubmit={g.save}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field tour="settings-name" label="نام فروشگاه" required error={g.errors.name}>
            <Input value={g.value.name} onChange={(e) => g.set("name", e.target.value)} maxLength={60} />
          </Field>
          <Field tour="settings-slogan" label="شعار" error={g.errors.slogan}>
            <Input value={g.value.slogan} onChange={(e) => g.set("slogan", e.target.value)} maxLength={160} />
          </Field>
          <Field tour="settings-description" label="توضیحات (متای صفحه‌ی اصلی)" error={g.errors.description} className="sm:col-span-2" hint="حدود ۱۵۰ کاراکتر برای نمایش کامل در گوگل">
            <Textarea value={g.value.description} onChange={(e) => g.set("description", e.target.value)} maxLength={300} className="min-h-20" />
          </Field>
          <Field tour="settings-announcement" label="نوار اعلان بالای سایت" error={g.errors.announcement} className="sm:col-span-2" hint="خالی بگذارید تا نوار نمایش داده نشود.">
            <Input value={g.value.announcement} onChange={(e) => g.set("announcement", e.target.value)} maxLength={160} />
          </Field>
        </div>
        <SaveBar tour="settings-general-save" pending={g.pending} dirty={g.dirty} />
      </form>
    </Card>
  );
}

function ContactForm({ initial }: { initial: Settings["contact"] }) {
  const g = useGroup("contact", initial);
  const hours = g.value.hours;
  const setHour = (i: number, patch: Partial<(typeof hours)[number]>) => g.set("hours", hours.map((h, j) => (j === i ? { ...h, ...patch } : h)));
  return (
    <Card id="contact" className="scroll-mt-24">
      <CardHeader tour="settings-contact" title="تماس و آدرس" description="در صفحه‌ی «تماس با ما»، پانویس و نقشه‌ی فروشگاه." />
      <form onSubmit={g.save}>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field tour="settings-phone" label="تلفن ثابت" error={g.errors.phone} hint="با کد شهر، مثل 01732000000">
            <Input dir="ltr" inputMode="tel" value={g.value.phone} onChange={(e) => g.set("phone", digits(e.target.value))} maxLength={11} />
          </Field>
          <Field tour="settings-mobile" label="موبایل" error={g.errors.mobile}>
            <Input dir="ltr" inputMode="tel" value={g.value.mobile} onChange={(e) => g.set("mobile", digits(e.target.value))} maxLength={11} />
          </Field>
          <Field tour="settings-email" label="ایمیل" error={g.errors.email}>
            <Input dir="ltr" type="email" value={g.value.email} onChange={(e) => g.set("email", e.target.value.trim())} maxLength={120} />
          </Field>
          <Field tour="settings-city" label="شهر" error={g.errors.city}>
            <Input value={g.value.city} onChange={(e) => g.set("city", e.target.value)} maxLength={60} />
          </Field>
          <Field tour="settings-address" label="آدرس کامل" error={g.errors.address} className="sm:col-span-2">
            <Input value={g.value.address} onChange={(e) => g.set("address", e.target.value)} maxLength={255} />
          </Field>
          <Field tour="settings-lat" label="عرض جغرافیایی (lat)" error={g.errors.lat} hint="از گوگل مپ: راست‌کلیک روی محل فروشگاه">
            <Input dir="ltr" inputMode="decimal" value={String(g.value.lat)} onChange={(e) => g.set("lat", e.target.value as unknown as number)} />
          </Field>
          <Field tour="settings-lng" label="طول جغرافیایی (lng)" error={g.errors.lng}>
            <Input dir="ltr" inputMode="decimal" value={String(g.value.lng)} onChange={(e) => g.set("lng", e.target.value as unknown as number)} />
          </Field>
          <div data-tour="settings-hours" className="space-y-2 sm:col-span-2">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <Clock className="size-4 text-muted-foreground" /> ساعات کاری
            </p>
            {hours.map((h, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <Input tour={i === 0 ? "settings-days" : undefined} value={h.days} onChange={(e) => setHour(i, { days: e.target.value })} maxLength={60} placeholder="مثلاً شنبه تا پنجشنبه" aria-invalid={!!g.errors[`hours.${i}.days`]} />
                <Input tour={i === 0 ? "settings-time" : undefined} value={h.time} onChange={(e) => setHour(i, { time: e.target.value })} maxLength={60} placeholder="مثلاً ۱۰ صبح تا ۱۰ شب" aria-invalid={!!g.errors[`hours.${i}.time`]} />
                <Button tour={i === 0 ? "settings-remove-hour" : undefined} variant="ghost" size="icon" aria-label="حذف ردیف" className="hover:text-destructive" onClick={() => g.set("hours", hours.filter((_, j) => j !== i))}>
                  <X />
                </Button>
              </div>
            ))}
            {Object.keys(g.errors).some((k) => k.startsWith("hours")) && <p className="text-xs font-semibold text-destructive">روز و ساعت هر ردیف را کامل کنید.</p>}
            {hours.length < 7 && (
              <Button tour="settings-add-hour" variant="soft" size="sm" onClick={() => g.set("hours", [...hours, { days: "", time: "" }])}>
                <Plus /> افزودن ردیف
              </Button>
            )}
          </div>
        </div>
        <SaveBar tour="settings-contact-save" pending={g.pending} dirty={g.dirty} />
      </form>
    </Card>
  );
}

function SocialForm({ initial }: { initial: Settings["social"] }) {
  const g = useGroup("social", initial);
  const handle = (v: string) => v.trim().replace(/^@+/, "").replace(/^https?:\/\/(www\.)?(instagram\.com|t\.me)\//i, "").replace(/\/+$/, "");
  return (
    <Card id="social" className="scroll-mt-24">
      <CardHeader tour="settings-social" title="شبکه‌های اجتماعی" description="فقط نام کاربری را وارد کنید؛ لینک‌ها خودکار ساخته می‌شوند. خالی = عدم نمایش." />
      <form onSubmit={g.save}>
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          <Field tour="settings-instagram" label="اینستاگرام" error={g.errors.instagram}>
            <Input dir="ltr" value={g.value.instagram} onChange={(e) => g.set("instagram", handle(e.target.value))} maxLength={60} placeholder="username" />
          </Field>
          <Field tour="settings-telegram" label="تلگرام" error={g.errors.telegram}>
            <Input dir="ltr" value={g.value.telegram} onChange={(e) => g.set("telegram", handle(e.target.value))} maxLength={60} placeholder="username" />
          </Field>
          <Field tour="settings-whatsapp" label="واتساپ فروشگاه" hint="برای درخواست لینک اسنپ‌پی؛ اگر خالی باشد فقط پیگیری از حساب کاربری فعال است." error={g.errors.whatsapp}>
            <Input dir="ltr" inputMode="tel" value={g.value.whatsapp} onChange={(e) => g.set("whatsapp", digits(e.target.value))} maxLength={11} placeholder="09xxxxxxxxx" />
          </Field>
        </div>
        <SaveBar tour="settings-social-save" pending={g.pending} dirty={g.dirty} />
      </form>
    </Card>
  );
}

function ShopForm({ initial }: { initial: Settings["shop"] }) {
  const g = useGroup("shop", initial);
  const num = (v: string, max: number) => Math.min(max, Number(digits(v)) || 0);
  return (
    <Card id="shop" className="scroll-mt-24">
      <CardHeader tour="settings-shop" title="سبد خرید، ارسال و پرداخت" />
      <form onSubmit={g.save}>
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          <Field tour="settings-shipping" label="حد ارسال رایگان (تومان)" error={g.errors.freeShippingThreshold} hint={g.value.freeShippingThreshold ? `سفارش‌های بالای ${formatNumber(g.value.freeShippingThreshold)} تومان` : "۰ = ارسال رایگان غیرفعال"}>
            <Input dir="ltr" inputMode="numeric" value={g.value.freeShippingThreshold.toLocaleString("en-US")} onChange={(e) => g.set("freeShippingThreshold", num(e.target.value, 1_000_000_000))} />
          </Field>
          <Field tour="settings-stock" label="هشدار موجودی کم" error={g.errors.lowStockThreshold} hint="«فقط X عدد باقی مانده» برای موجودی کمتر یا مساوی این عدد">
            <Input dir="ltr" inputMode="numeric" value={String(g.value.lowStockThreshold)} onChange={(e) => g.set("lowStockThreshold", num(e.target.value, 1000))} />
          </Field>
          <Field tour="settings-quantity" label="حداکثر تعداد هر کالا در سبد" error={g.errors.maxQtyPerItem} hint="بین ۱ تا ۵۰">
            <Input dir="ltr" inputMode="numeric" value={String(g.value.maxQtyPerItem)} onChange={(e) => g.set("maxQtyPerItem", num(e.target.value, 50))} className={cn(!g.value.maxQtyPerItem && "border-destructive")} />
          </Field>
          <Field tour="settings-policy" label="سیاست قیمت‌گذاری" error={g.errors.pricingPolicy}>
            <NativeSelect value={g.value.pricingPolicy} onChange={(e) => g.set("pricingPolicy", e.target.value as Settings["shop"]["pricingPolicy"])}>
              {Object.entries(pricingPolicies).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </NativeSelect>
          </Field>
          <Field tour="settings-discount" label="درصد تخفیف نقدی" error={g.errors.cashDiscountPercent} hint="پرداخت اینترنتی و کارت به کارت">
            <Input dir="ltr" inputMode="numeric" value={g.value.cashDiscountPercent || ""} onChange={(e) => g.set("cashDiscountPercent", num(e.target.value, 99))} />
          </Field>
          <Field tour="settings-fee" label="درصد کارمزد اسنپ‌پی" error={g.errors.installmentFeePercent} hint="فقط در صورت مجاز بودن طبق قرارداد پذیرنده">
            <Input dir="ltr" inputMode="numeric" value={g.value.installmentFeePercent || ""} onChange={(e) => g.set("installmentFeePercent", num(e.target.value, 100))} />
          </Field>
          <p className="text-xs leading-6 text-muted-foreground sm:col-span-3">فقط سیاست انتخاب‌شده روی مبلغ کالاها پس از تخفیف محصول اعمال می‌شود. هزینه ارسال و حد ارسال رایگان تغییر نمی‌کند. لینک اختصاصی هر سفارش اقساطی را در مدیریت سفارش وارد کنید.</p>
        </div>
        <SaveBar tour="settings-shop-save" pending={g.pending} dirty={g.dirty} />
      </form>
    </Card>
  );
}
