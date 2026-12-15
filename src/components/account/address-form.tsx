"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveAddressAction } from "@/app/(shop)/users/actions";
import type { AddressItem, GeoProvince } from "@/lib/account";
import { addressSchema, firstErrors } from "@/lib/account-validation";
import { useAuth } from "@/lib/store";
import { toEn, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buttonClass } from "./ui";

type Draft = { provinceId: string; cityId: string; address: string; postalCode: string; isDefault: boolean };

const fromAddress = (a?: AddressItem | null): Draft => ({
  provinceId: a ? String(a.provinceId) : "",
  cityId: a ? String(a.cityId) : "",
  address: a?.address ?? "",
  postalCode: a?.postalCode ?? "",
  isDefault: a?.isDefault ?? false,
});

/** Add / edit an address in a dialog. Used by the address book and the checkout page. */
export function AddressDialog({
  geo,
  address,
  open,
  onOpenChange,
  onSaved,
  forceDefault = false,
}: {
  geo: GeoProvince[];
  /** the address to edit; empty for a new one */
  address?: AddressItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (address: AddressItem) => void;
  /** the first address is always the default: hide the checkbox */
  forceDefault?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto rounded-[2rem] border-0 bg-milk p-6 sm:max-w-lg sm:p-8">
        {/* remount the form for every address so it starts from that address */}
        {open && <AddressForm key={address?.id ?? "new"} geo={geo} address={address} forceDefault={forceDefault} onDone={(a) => (onSaved?.(a), onOpenChange(false))} />}
      </DialogContent>
    </Dialog>
  );
}

function AddressForm({ geo, address, forceDefault, onDone }: { geo: GeoProvince[]; address?: AddressItem | null; forceDefault: boolean; onDone: (a: AddressItem) => void }) {
  const [draft, setDraft] = useState<Draft>(() => fromAddress(address));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const province = geo.find((p) => String(p.id) === draft.provinceId);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value, ...(key === "provinceId" ? { cityId: "" } : {}) }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // the dialog is portalled, but React still bubbles submit to an enclosing form (checkout)
    e.stopPropagation();
    const input = { ...draft, provinceId: Number(draft.provinceId) || 0, cityId: Number(draft.cityId) || 0, isDefault: forceDefault || draft.isDefault };
    const parsed = addressSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error));
      return;
    }
    start(async () => {
      const res = await saveAddressAction({ ...input, id: address?.id ?? null });
      if (!res.ok) {
        if (res.errors?.auth) useAuth.getState().setUser(null);
        setErrors(res.errors ?? {});
        toast.error(res.message);
        return;
      }
      if (!res.data) return;
      toast.success(res.message);
      onDone(res.data);
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <span className="grid size-13 place-items-center rounded-2xl bg-coral-soft text-coral">
        <MapPinned className="size-6" />
      </span>
      <DialogTitle className="mt-4 text-xl font-black text-ink">{address ? "ویرایش نشانی" : "نشانی جدید"}</DialogTitle>
      <DialogDescription className="mt-1 text-sm text-muted-foreground">سفارش‌ها به همین نشانی ارسال می‌شوند؛ لطفاً دقیق و کامل بنویسید.</DialogDescription>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="استان" error={errors.provinceId}>
          <Select value={draft.provinceId} onValueChange={(v) => set("provinceId", v)}>
            <SelectTrigger aria-invalid={!!errors.provinceId} className={cn(inputClass(errors.provinceId), "h-13! w-full justify-between")}>
              <SelectValue placeholder="انتخاب استان" />
            </SelectTrigger>
            <SelectContent className="max-h-72 rounded-2xl" position="popper">
              {geo.map((p) => (
                <SelectItem key={p.id} value={String(p.id)} className="rounded-xl py-2.5">
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="شهر" error={errors.cityId}>
          <Select value={draft.cityId} onValueChange={(v) => set("cityId", v)} disabled={!province}>
            <SelectTrigger aria-invalid={!!errors.cityId} className={cn(inputClass(errors.cityId), "h-13! w-full justify-between")}>
              <SelectValue placeholder={province ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"} />
            </SelectTrigger>
            <SelectContent className="max-h-72 rounded-2xl" position="popper">
              {province?.cities.map((c) => (
                <SelectItem key={c.id} value={String(c.id)} className="rounded-xl py-2.5">
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="نشانی کامل پستی" error={errors.address} className="sm:col-span-2">
          <textarea
            rows={3}
            value={draft.address}
            onChange={(e) => set("address", e.target.value)}
            maxLength={500}
            autoComplete="street-address"
            placeholder="خیابان، کوچه، پلاک، طبقه و واحد"
            aria-invalid={!!errors.address}
            className={cn(inputClass(errors.address), "h-auto resize-none py-3.5 leading-7")}
          />
        </Field>
        <Field label="کد پستی" error={errors.postalCode} hint="۱۰ رقم، بدون خط تیره">
          <input
            dir="ltr"
            inputMode="numeric"
            maxLength={10}
            value={toFa(draft.postalCode)}
            onChange={(e) => set("postalCode", toEn(e.target.value).replace(/\D/g, "").slice(0, 10))}
            autoComplete="postal-code"
            placeholder="۱۲۳۴۵۶۷۸۹۰"
            aria-invalid={!!errors.postalCode}
            className={cn(inputClass(errors.postalCode), "text-start tracking-[0.2em]")}
          />
        </Field>
        {!forceDefault && (
          <label className="flex cursor-pointer items-center gap-3 self-end rounded-2xl bg-cream px-4 py-3.5 sm:mb-6">
            <input type="checkbox" checked={draft.isDefault} onChange={(e) => set("isDefault", e.target.checked)} className="peer sr-only" />
            <span className="grid size-6 shrink-0 place-items-center rounded-lg border-2 border-ink/20 text-transparent transition peer-checked:border-coral peer-checked:bg-coral peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-coral/25">
              <Check className="size-4" strokeWidth={3} />
            </span>
            <span className="text-sm font-bold text-ink">نشانی پیش‌فرض باشد</span>
          </label>
        )}
      </div>

      <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="submit" disabled={pending} className={cn(buttonClass.primary, "sm:min-w-44")}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" strokeWidth={3} />}
          {address ? "ذخیره‌ی تغییرات" : "ذخیره‌ی نشانی"}
        </button>
      </div>
    </form>
  );
}

export const inputClass = (error?: string) =>
  cn(
    "h-13 w-full rounded-2xl border-2 bg-cream px-4 text-sm font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-muted-foreground/70 focus:border-coral focus:bg-milk focus:ring-4 focus:ring-coral/15 disabled:cursor-not-allowed disabled:opacity-60",
    error ? "border-destructive/60 bg-destructive/5" : "border-transparent",
  );

export function Field({ label, error, hint, className, children }: { label: string; error?: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-bold text-ink">{label}</span>
      {children}
      {error ? <span className="text-xs font-semibold text-destructive">{error}</span> : hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}
