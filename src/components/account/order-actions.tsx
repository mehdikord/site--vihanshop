"use client";

import { useState, useTransition } from "react";
import { Copy, Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { syncCartAction } from "@/app/(shop)/_actions/cart";
import { cancelOrderAction } from "@/app/(shop)/users/actions";
import { useCart } from "@/lib/store";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buttonClass } from "./ui";

/** Puts the products of a past order back in the cart (with today's price and stock). */
export function BuyAgainButton({ items, className }: { items: { productId: number | null; quantity: number }[]; className?: string }) {
  const [pending, start] = useTransition();
  const ids = items.map((i) => i.productId).filter((id): id is number => !!id);
  if (!ids.length) return null;

  const buyAgain = () =>
    start(async () => {
      const fresh = await syncCartAction(ids);
      const cart = useCart.getState();
      let added = 0;
      for (const p of fresh) {
        if (p.stock <= 0) continue;
        cart.add(p, items.find((i) => i.productId === p.id)?.quantity ?? 1);
        added++;
      }
      if (!added) {
        toast.error("کالاهای این سفارش فعلاً موجود نیستند");
        return;
      }
      if (added < ids.length) toast(`${toFa(ids.length - added)} کالا ناموجود بود و به سبد اضافه نشد`);
      cart.openCart();
    });

  return (
    <button type="button" onClick={buyAgain} disabled={pending} className={cn(buttonClass.primary, className)}>
      {pending ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
      خرید دوباره
    </button>
  );
}

export function CancelOrderButton({ number, className }: { number: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(buttonClass.ghost, "text-destructive hover:bg-destructive/10 hover:text-destructive", className)}>
        <XCircle className="size-4" /> لغو سفارش
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-[2rem] border-0 bg-milk p-7 sm:max-w-md" showCloseButton={false}>
          <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <XCircle className="size-7" />
          </span>
          <DialogTitle className="mt-2 text-xl font-black text-ink">سفارش لغو شود؟</DialogTitle>
          <DialogDescription className="text-sm leading-7 text-muted-foreground">
            سفارش <b dir="ltr">{toFa(number)}</b> لغو می‌شود و کالاهای آن دوباره در فروشگاه موجود می‌شوند. این کار برگشت‌پذیر نیست.
          </DialogDescription>
          <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose className={buttonClass.outline}>منصرف شدم</DialogClose>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const res = await cancelOrderAction(number);
                  if (res.ok) {
                    toast.success(res.message);
                    setOpen(false);
                  } else toast.error(res.message);
                })
              }
              className={cn(buttonClass.primary, "bg-destructive shadow-destructive/20 hover:bg-ink")}
            >
              {pending && <Loader2 className="size-4 animate-spin" />}
              بله، لغو شود
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CopyButton({ value, label = "کپی" }: { value: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          toast.success("کپی شد");
        } catch {
          toast.error("کپی ممکن نشد");
        }
      }}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink/5 px-3 text-xs font-bold text-ink transition hover:bg-ink hover:text-white"
    >
      <Copy className="size-3.5" /> {label}
    </button>
  );
}

export function PrintButton({ className, label = "چاپ فاکتور" }: { className?: string; label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={cn(buttonClass.outline, className)}>
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <path d="M6 14h12v8H6z" />
      </svg>
      {label}
    </button>
  );
}
