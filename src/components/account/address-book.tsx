"use client";

import { useState, useTransition } from "react";
import { Loader2, MapPin, MapPinPlus, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { deleteAddressAction, setDefaultAddressAction } from "@/app/(shop)/users/actions";
import type { AddressItem, GeoProvince } from "@/lib/account";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AddressDialog } from "./address-form";
import { EmptyState, Panel, buttonClass } from "./ui";

export function AddressBook({ addresses, geo }: { addresses: AddressItem[]; geo: GeoProvince[] }) {
  const [editing, setEditing] = useState<AddressItem | null>(null);
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState<AddressItem | null>(null);

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };

  return (
    <>
      {addresses.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <AddressCard
              key={a.id}
              address={a}
              onEdit={() => {
                setEditing(a);
                setOpen(true);
              }}
              onDelete={() => setRemoving(a)}
            />
          ))}
          <li>
            <button
              type="button"
              onClick={openNew}
              className="flex h-full min-h-48 w-full flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed border-ink/15 p-6 text-ink/70 transition hover:border-coral hover:bg-coral/[0.04] hover:text-coral"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-sand">
                <MapPinPlus className="size-6" />
              </span>
              <span className="text-sm font-extrabold">افزودن نشانی جدید</span>
            </button>
          </li>
        </ul>
      ) : (
        <Panel>
          <EmptyState
            icon={MapPin}
            title="هنوز نشانی‌ای ذخیره نکرده‌اید"
            text="نشانی‌ها را یک بار ذخیره کنید تا هنگام خرید فقط یکی را انتخاب کنید."
            action={
              <button type="button" onClick={openNew} className={buttonClass.primary}>
                <MapPinPlus className="size-4" /> افزودن نشانی
              </button>
            }
          />
        </Panel>
      )}

      <AddressDialog geo={geo} address={editing} open={open} onOpenChange={setOpen} forceDefault={!addresses.length} />
      <DeleteDialog address={removing} onClose={() => setRemoving(null)} />
    </>
  );
}

function AddressCard({ address: a, onEdit, onDelete }: { address: AddressItem; onEdit: () => void; onDelete: () => void }) {
  const [pending, start] = useTransition();
  return (
    <li
      className={cn(
        "relative flex flex-col rounded-[1.5rem] border bg-milk p-5 transition",
        a.isDefault ? "border-coral/50 shadow-[0_18px_40px_-30px_rgba(80,114,89,0.7)]" : "border-border/80",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2.5">
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", a.isDefault ? "bg-coral text-white" : "bg-sand text-ink")}>
            <MapPin className="size-5" />
          </span>
          <span>
            <span className="block text-base font-black text-ink">{a.cityName}</span>
            <span className="block text-xs text-muted-foreground">استان {a.provinceName}</span>
          </span>
        </p>
        {a.isDefault && <span className="rounded-full bg-coral/10 px-3 py-1 text-xs font-extrabold text-coral">پیش‌فرض</span>}
      </div>

      <p className="mt-4 flex-1 text-sm leading-7 text-ink/80">{a.address}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        کد پستی{" "}
        <b dir="ltr" className="font-black tracking-[0.18em] text-ink">
          {toFa(a.postalCode)}
        </b>
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-dashed border-border pt-3">
        <button type="button" onClick={onEdit} className={buttonClass.ghost}>
          <Pencil className="size-4" /> ویرایش
        </button>
        {!a.isDefault && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await setDefaultAddressAction(a.id);
                if (res.ok) toast.success(res.message);
                else toast.error(res.message);
              })
            }
            className={buttonClass.ghost}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Star className="size-4" />}
            پیش‌فرض شود
          </button>
        )}
        <button type="button" onClick={onDelete} className={cn(buttonClass.ghost, "ms-auto text-destructive/80 hover:bg-destructive/10 hover:text-destructive")} aria-label={`حذف نشانی ${a.cityName}`}>
          <Trash2 className="size-4" />
        </button>
      </div>
    </li>
  );
}

function DeleteDialog({ address, onClose }: { address: AddressItem | null; onClose: () => void }) {
  const [pending, start] = useTransition();
  return (
    <Dialog open={!!address} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-[2rem] border-0 bg-milk p-7 sm:max-w-md" showCloseButton={false}>
        <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <Trash2 className="size-6" />
        </span>
        <DialogTitle className="mt-2 text-xl font-black text-ink">این نشانی حذف شود؟</DialogTitle>
        <DialogDescription className="text-sm leading-7 text-muted-foreground">
          {address && `${address.provinceName}، ${address.cityName}، ${address.address}`}
        </DialogDescription>
        <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <DialogClose className={buttonClass.outline}>انصراف</DialogClose>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              address &&
              start(async () => {
                const res = await deleteAddressAction(address.id);
                if (res.ok) {
                  toast.success(res.message);
                  onClose();
                } else toast.error(res.message);
              })
            }
            className={cn(buttonClass.primary, "bg-destructive shadow-destructive/20 hover:bg-ink")}
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            حذف نشانی
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
