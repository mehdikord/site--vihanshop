"use client";

import { useTourActive } from "./tour/engine";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AlertTriangle, Loader2, Search, X } from "lucide-react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/action-result";
import { cn } from "@/lib/utils";
import { Button, NativeSelect, inputClass } from "./ui";

/* ------------------------------------------------------------------ */
/* Server Action runner                                                */
/* ------------------------------------------------------------------ */

/**
 * Runs a Server Action inside a transition, toasts its message and keeps field errors.
 * `onSuccess` runs only when the action returns ok.
 */
export function useAction() {
  const [pending, startTransition] = React.useTransition();
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const run = React.useCallback(
    <T,>(action: () => Promise<ActionResult<T>>, opts?: { onSuccess?: (data: T | undefined) => void; silent?: boolean }) => {
      startTransition(async () => {
        try {
          const result = await action();
          if (result.ok) {
            setErrors({});
            if (result.message && !opts?.silent) toast.success(result.message);
            opts?.onSuccess?.(result.data);
          } else {
            setErrors(result.errors ?? {});
            toast.error(result.message);
          }
        } catch (error) {
          // redirects thrown by actions are handled by Next; anything else is unexpected
          if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
          toast.error("ارتباط با سرور برقرار نشد. دوباره تلاش کنید");
        }
      });
    },
    [],
  );

  const clearError = React.useCallback((key: string) => {
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }, []);

  return { pending, errors, setErrors, clearError, run };
}

/* ------------------------------------------------------------------ */
/* Switch                                                              */
/* ------------------------------------------------------------------ */

export function Switch({
  tour,
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
}: {
  tour?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const id = React.useId();
  return (
    <div data-tour={tour} className={cn("flex items-center justify-between gap-4", className)}>
      {(label || description) && (
        <label htmlFor={id} className="min-w-0 cursor-pointer">
          {label && <span className="block text-sm font-bold text-ink">{label}</span>}
          {description && <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{description}</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:ring-4 focus-visible:ring-coral/25 disabled:opacity-50",
          checked ? "bg-coral" : "bg-ink/15",
        )}
      >
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[inset-inline-start] duration-200", checked ? "start-[1.375rem]" : "start-0.5")} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
}) {
  // Driver owns focus and outside interaction in a create-form preview.
  const guided = useTourActive();
  const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl", full: "max-w-[min(96vw,80rem)]" };
  return (
    <DialogPrimitive.Root modal={!guided} open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          data-admin-modal=""
          onInteractOutside={guided ? (event) => event.preventDefault() : undefined}
          onOpenAutoFocus={guided ? (event) => event.preventDefault() : undefined}
          dir="rtl"
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[92svh] w-[calc(100%-1.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-white shadow-[0_40px_120px_-30px_rgba(31,25,21,0.55)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.97] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.97]",
            widths[size],
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border/70 px-6 py-4">
            <div className="min-w-0">
              <DialogPrimitive.Title className="text-base font-black text-ink">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-xs leading-5 text-muted-foreground">{description}</DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">{typeof title === "string" ? title : "پنجره"}</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <Button data-admin-modal-close="" variant="ghost" size="icon-sm" aria-label="بستن" className="-me-2 -mt-1">
                <X />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && <div data-tour="modal-footer" className="flex flex-wrap items-center justify-end gap-2 border-t border-border/70 bg-cream/40 px-6 py-3.5">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm                                                             */
/* ------------------------------------------------------------------ */

export function ConfirmDialog({
  open,
  onOpenChange,
  title = "از حذف این مورد مطمئن هستید؟",
  description = "این عملیات قابل بازگشت نیست.",
  confirmLabel = "بله، حذف شود",
  pending,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          dir="rtl"
          className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 text-center shadow-[0_40px_120px_-30px_rgba(31,25,21,0.55)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.97]"
        >
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <DialogPrimitive.Title className="mt-4 text-base font-black text-ink">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</DialogPrimitive.Description>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <DialogPrimitive.Close asChild>
              <Button variant="outline" disabled={pending}>
                انصراف
              </Button>
            </DialogPrimitive.Close>
            <Button variant="danger" className="bg-destructive text-white hover:bg-destructive/90" disabled={pending} onClick={onConfirm}>
              {pending && <Loader2 className="animate-spin" />}
              {confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** A small icon/text button that confirms and then runs a delete action. */
export function DeleteButton({
  tour,
  action,
  title,
  description,
  children,
  className,
  onDone,
}: {
  tour?: string;
  action: () => Promise<ActionResult<unknown>>;
  title?: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  onDone?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const { pending, run } = useAction();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} data-tour={tour} className={className}>
        {children}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        pending={pending}
        onConfirm={() =>
          run(action, {
            onSuccess: () => {
              setOpen(false);
              onDone?.();
            },
          })
        }
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* URL driven list controls                                            */
/* ------------------------------------------------------------------ */

function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = React.useTransition();
  const update = React.useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      next.delete("page");
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [params, pathname, router],
  );
  return { params, update, pending };
}

export function SearchBox({ tour, placeholder = "جستجو…", param = "q", className }: { tour?: string; placeholder?: string; param?: string; className?: string }) {
  const { params, update, pending } = useQueryUpdater();
  const initial = params.get(param) ?? "";
  const [value, setValue] = React.useState(initial);
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div data-tour={tour} className={cn("relative w-full sm:w-72", className)}>
      <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          setValue(v);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => update({ [param]: v.trim() || null }), 350);
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(inputClass, "h-10 ps-10")}
      />
      {pending && <Loader2 className="absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
    </div>
  );
}

export function FilterSelect({
  tour,
  param,
  options,
  allLabel = "همه",
  className,
  label,
}: {
  tour?: string;
  param: string;
  options: { value: string; label: string }[];
  allLabel?: string;
  className?: string;
  label: string;
}) {
  const { params, update } = useQueryUpdater();
  return (
    <NativeSelect tour={tour} aria-label={label} value={params.get(param) ?? ""} onChange={(e) => update({ [param]: e.target.value || null })} className={cn("h-10 w-auto min-w-36", className)}>
      <option value="">{allLabel}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </NativeSelect>
  );
}

export function TabFilter({ tour, param, options }: { tour?: string; param: string; options: { value: string; label: string; count?: number }[] }) {
  const { params, update } = useQueryUpdater();
  const current = params.get(param) ?? "";
  return (
    <div data-tour={tour} className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl bg-ink/[0.04] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => update({ [param]: o.value || null })}
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition",
            current === o.value ? "bg-white text-ink shadow-sm" : "text-muted-foreground hover:text-ink",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className={cn("rounded-md px-1.5 py-0.5 text-[0.65rem]", current === o.value ? "bg-coral/10 text-coral" : "bg-ink/5")}>{o.count.toLocaleString("fa-IR")}</span>}
        </button>
      ))}
    </div>
  );
}
