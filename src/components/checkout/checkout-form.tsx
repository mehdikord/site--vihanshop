"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Bike, Check, Mailbox, MapPin, MapPinPlus, NotebookPen, PackageOpen, Pencil, Rocket, Truck, User } from "lucide-react";
import { toast } from "sonner";
import { AddressDialog } from "@/components/account/address-form";
import { useCartSummary, useSite } from "@/components/site-provider";
import type { AddressItem, GeoProvince } from "@/lib/account";
import { checkoutInfoSchema, fieldErrors } from "@/lib/checkout";
import { shippingCost, useCart, useCheckout, type CheckoutInfo } from "@/lib/store";
import type { ShippingOption } from "@/lib/types";
import { formatNumber, formatPrice, toEn, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CheckoutSteps } from "./steps";

const shippingIcons: Record<string, typeof Mailbox> = { post: Mailbox, tipax: Rocket, courier: Bike };

type Draft = Omit<CheckoutInfo, "address">;
type Errors = Partial<Record<keyof Draft, string>>;

const snapshot = (a: AddressItem): CheckoutInfo["address"] => ({ province: a.provinceName, city: a.cityName, address: a.address, postalCode: a.postalCode });

export function CheckoutForm({
  shippingOptions,
  addresses: savedAddresses,
  geo,
  recipient,
}: {
  shippingOptions: ShippingOption[];
  addresses: AddressItem[];
  geo: GeoProvince[];
  recipient: { firstName: string; lastName: string; phone: string };
}) {
  const router = useRouter();
  const { freeShippingThreshold } = useSite();
  const { lines, count, subtotal, discount, total, hydrated } = useCartSummary();
  const saved = useCheckout((s) => s.info);
  const setInfo = useCheckout((s) => s.setInfo);
  const openCart = useCart((s) => s.openCart);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  // addresses added on this page (until the server list catches up)
  const [added, setAdded] = useState<AddressItem[]>([]);
  const [dialog, setDialog] = useState<{ open: boolean; address: AddressItem | null }>({ open: false, address: null });

  const addresses = [...savedAddresses.map((a) => added.find((x) => x.id === a.id) ?? a), ...added.filter((x) => !savedAddresses.some((a) => a.id === x.id))];
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  // until the user edits something, mirror the last saved info (if any), else the account details
  const base: Draft = draft ?? (saved ? { ...saved } : { ...recipient, addressId: defaultAddress?.id ?? 0, note: "", shipping: "" });
  // fall back to the default address / first active method when the saved one is gone
  const values: Draft = {
    ...base,
    addressId: addresses.some((a) => a.id === base.addressId) ? base.addressId : (defaultAddress?.id ?? 0),
    shipping: shippingOptions.some((m) => m.id === base.shipping) ? base.shipping : (shippingOptions[0]?.id ?? ""),
  };
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft({ ...values, [key]: value });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const chosen = addresses.find((a) => a.id === values.addressId);

  const method = shippingOptions.find((m) => m.id === values.shipping);
  const shipping = shippingCost(method, total, freeShippingThreshold);
  const payable = total + shipping;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = checkoutInfoSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error) as Errors);
      toast.error("لطفاً موارد مشخص‌شده را تکمیل کنید");
      window.setTimeout(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(), 0);
      return;
    }
    if (!chosen) return;
    setSubmitting(true);
    setInfo({ ...parsed.data, note: parsed.data.note ?? "", address: snapshot(chosen) });
    router.push("/checkout/invoice");
  };

  if (!hydrated) return <CheckoutSkeleton />;

  if (count === 0) {
    return (
      <div className="container-x flex flex-col items-center py-24 text-center">
        <span className="grid size-28 place-items-center rounded-full bg-coral-soft">
          <PackageOpen className="size-12 text-coral" strokeWidth={1.5} />
        </span>
        <h1 className="mt-6 text-2xl font-black text-ink">برای تکمیل خرید، ابتدا محصولی به سبد اضافه کنید</h1>
        <Link href="/products" className="mt-6 inline-flex h-13 items-center gap-2 rounded-full bg-coral px-8 text-sm font-extrabold text-white hover:bg-ink">
          مشاهده محصولات <ArrowLeft className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-10 md:py-14">
      <CheckoutSteps current={2} />

      <div className="mt-10 md:mt-14">
        <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-black leading-tight tracking-tight text-ink">تکمیل اطلاعات خرید</h1>
        <p className="mt-1 text-sm text-muted-foreground">مشخصات گیرنده و نشانی تحویل سفارش را وارد کنید.</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:gap-8">
        <div className="space-y-6">
          {/* recipient */}
          <fieldset className="rounded-[2rem] bg-milk p-6 shadow-[0_14px_44px_-30px_rgba(31,25,21,0.45)] md:p-8">
            <legend className="sr-only">مشخصات گیرنده</legend>
            <SectionTitle icon={User} n={1} title="مشخصات گیرنده" tone="bg-coral-soft text-coral" />
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="نام" error={errors.firstName}>
                <input className={input(errors.firstName)} aria-invalid={!!errors.firstName} value={values.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" maxLength={60} placeholder="مثلاً سارا" />
              </Field>
              <Field label="نام خانوادگی" error={errors.lastName}>
                <input className={input(errors.lastName)} aria-invalid={!!errors.lastName} value={values.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" maxLength={60} placeholder="مثلاً محمدی" />
              </Field>
              <Field label="شماره موبایل گیرنده" error={errors.phone} hint="برای هماهنگی ارسال و پیامک رهگیری">
                <input
                  className={cn(input(errors.phone), "text-start tracking-widest")}
                  dir="ltr"
                  aria-invalid={!!errors.phone}
                  inputMode="numeric"
                  maxLength={11}
                  value={toFa(values.phone)}
                  onChange={(e) => set("phone", toEn(e.target.value).replace(/\D/g, "").slice(0, 11))}
                  autoComplete="tel"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                />
              </Field>
            </div>
          </fieldset>

          {/* address */}
          <fieldset className="rounded-[2rem] bg-milk p-6 shadow-[0_14px_44px_-30px_rgba(31,25,21,0.45)] md:p-8">
            <legend className="sr-only">نشانی تحویل</legend>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionTitle icon={MapPin} n={2} title="نشانی تحویل" tone="bg-coral-soft text-coral" />
              {addresses.length > 0 && (
                <button type="button" onClick={() => setDialog({ open: true, address: null })} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-cream px-4 text-xs font-extrabold text-ink transition hover:bg-ink hover:text-white">
                  <MapPinPlus className="size-4" /> نشانی جدید
                </button>
              )}
            </div>
            {errors.addressId && <p className="mt-4 text-xs font-semibold text-destructive">{errors.addressId}</p>}

            {addresses.length ? (
              <div className="mt-6 grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="نشانی تحویل">
                {addresses.map((a) => {
                  const active = values.addressId === a.id;
                  return (
                    <div key={a.id} className={cn("relative rounded-[1.5rem] border-2 transition", active ? "border-coral bg-coral/5 shadow-lg shadow-coral/10" : "border-border hover:border-ink/30")}>
                      <button type="button" role="radio" aria-checked={active} onClick={() => set("addressId", a.id)} className="flex w-full items-start gap-3 p-4 pe-12 text-start">
                        <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 transition", active ? "border-coral bg-coral text-white" : "border-ink/15 text-transparent")}>
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-ink">
                            {a.provinceName}، {a.cityName}
                            {a.isDefault && <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[0.65rem] font-bold text-ink/70">پیش‌فرض</span>}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-xs leading-6 text-ink/70">{a.address}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">کد پستی {toFa(a.postalCode)}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDialog({ open: true, address: a })}
                        aria-label="ویرایش نشانی"
                        className="absolute end-3 top-3 grid size-8 place-items-center rounded-full text-ink/50 transition hover:bg-ink/5 hover:text-ink"
                      >
                        <Pencil className="size-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setDialog({ open: true, address: null })}
                className={cn(
                  "mt-6 flex w-full flex-col items-center gap-3 rounded-[1.5rem] border-2 border-dashed p-8 text-center transition hover:border-coral hover:bg-coral/[0.04]",
                  errors.addressId ? "border-destructive/50" : "border-ink/15",
                )}
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-coral-soft text-coral">
                  <MapPinPlus className="size-6" />
                </span>
                <span className="text-sm font-extrabold text-ink">افزودن نشانی تحویل</span>
                <span className="text-xs text-muted-foreground">نشانی در حساب شما ذخیره می‌شود تا خریدهای بعدی سریع‌تر باشد.</span>
              </button>
            )}
          </fieldset>

          <AddressDialog
            geo={geo}
            address={dialog.address}
            open={dialog.open}
            onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
            forceDefault={!addresses.length}
            onSaved={(a) => {
              setAdded((list) => [...list.filter((x) => x.id !== a.id), a]);
              set("addressId", a.id);
            }}
          />

          {/* shipping */}
          <fieldset className="rounded-[2rem] bg-milk p-6 shadow-[0_14px_44px_-30px_rgba(31,25,21,0.45)] md:p-8">
            <legend className="sr-only">روش ارسال</legend>
            <SectionTitle icon={Rocket} n={3} title="روش ارسال" tone="bg-coral-soft text-coral" />
            {errors.shipping && <p className="mt-4 text-xs font-semibold text-destructive">{errors.shipping}</p>}
            <div className="mt-6 grid gap-3 md:grid-cols-3" role="radiogroup" aria-label="روش ارسال">
              {shippingOptions.map((m) => {
                const Icon = shippingIcons[m.id] ?? Truck;
                const active = values.shipping === m.id;
                const cost = shippingCost(m, total, freeShippingThreshold);
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => set("shipping", m.id)}
                    className={cn(
                      "relative flex flex-col items-start rounded-[1.5rem] border-2 p-4 text-start transition",
                      active ? "border-coral bg-coral/5 shadow-lg shadow-coral/10" : "border-border hover:border-ink/30",
                    )}
                  >
                    <span className={cn("absolute end-3.5 top-3.5 grid size-6 place-items-center rounded-full border-2 transition", active ? "border-coral bg-coral text-white" : "border-ink/15 text-transparent")}>
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <span className={cn("grid size-11 place-items-center rounded-2xl transition", active ? "bg-coral text-white" : "bg-cream text-ink")}>
                      <Icon className="size-5" />
                    </span>
                    <span className="mt-3 text-sm font-extrabold text-ink">{m.title}</span>
                    <span className="mt-0.5 text-xs text-muted-foreground">{m.desc}</span>
                    <span className="mt-3 text-xs font-semibold text-ink/70">{m.eta}</span>
                    <span className={cn("mt-1 text-sm font-black", cost === 0 ? "text-ink" : "text-ink")}>{cost === 0 ? "رایگان" : formatPrice(cost)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* note */}
          <fieldset className="rounded-[2rem] bg-milk p-6 shadow-[0_14px_44px_-30px_rgba(31,25,21,0.45)] md:p-8">
            <legend className="sr-only">توضیحات سفارش</legend>
            <SectionTitle icon={NotebookPen} n={4} title="توضیحات سفارش (اختیاری)" tone="bg-coral-soft text-coral" />
            <textarea
              className={cn(input(), "mt-6 h-auto resize-none py-3.5 leading-7")}
              rows={3}
              value={values.note}
              maxLength={500}
              onChange={(e) => set("note", e.target.value)}
              placeholder="اگر نکته‌ای برای بسته‌بندی هدیه یا زمان تحویل دارید، اینجا بنویسید."
            />
          </fieldset>
        </div>

        {/* summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-[2rem] bg-milk p-6 shadow-[0_24px_70px_-40px_rgba(31,25,21,0.55)] md:p-7">
            <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-apricot via-coral to-ink" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-ink">سفارش شما</h2>
              <button type="button" onClick={openCart} className="text-xs font-bold text-coral hover:underline">
                ویرایش سبد
              </button>
            </div>

            <ul className="no-scrollbar mt-4 max-h-64 space-y-3 overflow-y-auto">
              {lines.map(({ product, qty, lineTotal }) => (
                <li key={product.id} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-muted">
                    {product.image && <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />}
                    <span className="absolute -end-0 -top-0 grid size-5 place-items-center rounded-bl-lg rounded-tr-2xl bg-ink text-[0.65rem] font-bold text-white">{toFa(qty)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-sm font-bold text-ink">{product.name}</span>
                    <span className="text-xs text-muted-foreground">{product.categoryName}</span>
                  </span>
                  <span className="text-sm font-extrabold text-ink">{formatNumber(lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-3 border-t border-dashed border-border pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">قیمت کالاها</dt>
                <dd className="font-bold text-ink">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-ink">
                  <dt className="font-semibold">تخفیف</dt>
                  <dd className="font-bold">{formatPrice(discount)}−</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">هزینه ارسال</dt>
                <dd className={cn("font-bold", shipping === 0 ? "text-ink" : "text-ink")}>{shipping === 0 ? "رایگان" : formatPrice(shipping)}</dd>
              </div>
              <div className="flex items-end justify-between border-t-2 border-dashed border-border pt-4">
                <dt className="font-extrabold text-ink">مبلغ قابل پرداخت</dt>
                <dd className="text-2xl font-black text-ink">
                  {formatNumber(payable)} <span className="text-xs font-normal text-muted-foreground">تومان</span>
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="group mt-5 flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-coral text-base font-extrabold text-white shadow-xl shadow-coral/30 transition hover:bg-ink disabled:opacity-70"
            >
              {submitting ? "در حال ثبت…" : "ثبت اطلاعات و مشاهده فاکتور"}
              <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
            </button>
            <Link href="/cart" className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold text-muted-foreground hover:text-ink">
              <ArrowRight className="size-4" /> بازگشت به سبد خرید
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}

const input = (error?: string) =>
  cn(
    "h-13 w-full rounded-2xl border-2 bg-cream px-4 text-sm font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-muted-foreground/70 focus:border-coral focus:bg-milk focus:ring-4 focus:ring-coral/15",
    error ? "border-destructive/60 bg-destructive/5" : "border-transparent",
  );

function SectionTitle({ icon: Icon, n, title, tone }: { icon: typeof User; n: number; title: string; tone: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={cn("grid size-12 place-items-center rounded-2xl", tone)}>
        <Icon className="size-5.5" />
      </span>
      <div>
        <span className="text-[0.7rem] font-bold text-muted-foreground">گام {toFa(n)}</span>
        <h2 className="text-lg font-black leading-tight text-ink">{title}</h2>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-bold text-ink">{label}</span>
      {children}
      {error ? (
        <span className="text-xs font-semibold text-destructive">{error}</span>
      ) : hint ? (
        <span className="text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="container-x py-16" aria-busy="true">
      <div className="mx-auto h-14 max-w-2xl animate-pulse rounded-full bg-muted" />
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="h-96 animate-pulse rounded-[2rem] bg-muted" />
        <div className="hidden h-80 animate-pulse rounded-[2rem] bg-muted lg:block" />
      </div>
    </div>
  );
}
