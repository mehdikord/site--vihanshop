import { TourButton, type TourId } from "./tour/tour-button";
import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export const buttonClass = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition outline-none focus-visible:ring-4 focus-visible:ring-coral/25 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-coral text-white shadow-[0_8px_20px_-10px_rgba(80,114,89,0.7)] hover:bg-coral-dark",
        dark: "bg-ink text-white hover:bg-ink-soft",
        outline: "border border-border bg-milk text-ink hover:border-ink/25 hover:bg-white",
        ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
        danger: "bg-destructive/10 text-destructive hover:bg-destructive hover:text-white",
        soft: "bg-coral/10 text-coral hover:bg-coral/15",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-12 px-6 text-[0.95rem]",
        icon: "size-9",
        "icon-sm": "size-8 rounded-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariants = VariantProps<typeof buttonClass>;

export function Button({ tour, className, variant, size, ...props }: React.ComponentProps<"button"> & { tour?: string } & ButtonVariants) {
  return <button type="button" data-tour={tour} className={cn(buttonClass({ variant, size }), className)} {...props} />;
}

export function LinkButton({ tour, className, variant, size, ...props }: React.ComponentProps<typeof Link> & { tour?: string } & ButtonVariants) {
  return <Link data-tour={tour} className={cn(buttonClass({ variant, size }), className)} {...props} />;
}

/* ------------------------------------------------------------------ */
/* Form controls                                                       */
/* ------------------------------------------------------------------ */

export const inputClass =
  "w-full rounded-xl border border-border bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-muted-foreground/70 hover:border-ink/20 focus:border-coral focus:ring-4 focus:ring-coral/15 disabled:cursor-not-allowed disabled:bg-muted aria-invalid:border-destructive/60 aria-invalid:focus:ring-destructive/15";

export function Input({ tour, className, ...props }: React.ComponentProps<"input"> & { tour?: string }) {
  return <input data-tour={tour} className={cn(inputClass, "h-11", className)} {...props} />;
}

export function Textarea({ tour, className, ...props }: React.ComponentProps<"textarea"> & { tour?: string }) {
  return <textarea data-tour={tour} className={cn(inputClass, "min-h-24 resize-y py-2.5 leading-7", className)} {...props} />;
}

export function NativeSelect({ tour, className, children, ...props }: React.ComponentProps<"select"> & { tour?: string }) {
  return (
    <select
      data-tour={tour} className={cn(
        inputClass,
        "h-11 cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%237b6f66%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[position:left_0.85rem_center] bg-no-repeat pe-3.5 ps-9",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Field({
  tour,
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
  action,
}: {
  tour?: string;
  label?: React.ReactNode;
  htmlFor?: string;
  error?: string;
  hint?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div data-tour={tour} className={cn("flex flex-col gap-1.5", className)}>
      {(label || action) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={htmlFor} className="text-[0.8rem] font-bold text-ink/85">
              {label}
              {required && <span className="ms-0.5 text-coral">*</span>}
            </label>
          )}
          {action}
        </div>
      )}
      {children}
      {error ? (
        <p className="text-xs font-semibold text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-5 text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function PageHeader({
  tour,
  title,
  description,
  actions,
  back,
}: {
  tour?: TourId;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div data-tour={tour ? "page-header" : undefined} className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground transition hover:text-coral">
            <span aria-hidden>→</span> {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-black tracking-tight text-ink md:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {(tour || actions) && (
        <div className="flex flex-wrap items-center gap-2">
          {tour && <TourButton tour={tour} />}
          {actions}
        </div>
      )}
    </div>
  );
}

export function Card({ tour, className, ...props }: React.ComponentProps<"section"> & { tour?: string }) {
  return <section data-tour={tour} className={cn("rounded-2xl border border-border/80 bg-white shadow-[0_1px_2px_rgba(31,25,21,0.04)]", className)} {...props} />;
}

export function CardHeader({ tour, title, description, actions, className }: { tour?: string; title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div data-tour={tour} className={cn("flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4", className)}>
      <div>
        <h2 className="text-[0.95rem] font-extrabold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data display                                                        */
/* ------------------------------------------------------------------ */

const badgeTones = {
  neutral: "bg-ink/[0.06] text-ink/70",
  success: "bg-emerald-500/10 text-emerald-700",
  warning: "bg-amber-500/15 text-amber-800",
  danger: "bg-destructive/10 text-destructive",
  info: "bg-sky-500/10 text-sky-700",
  brand: "bg-coral/10 text-coral",
  dark: "bg-ink text-white",
} as const;

export type BadgeTone = keyof typeof badgeTones;

export function Badge({ tour, tone = "neutral", className, children, dot }: { tour?: string; tone?: BadgeTone; className?: string; children: React.ReactNode; dot?: boolean }) {
  return (
    <span data-tour={tour} className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-bold leading-none", badgeTones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function EmptyState({ tour, icon: Icon, title, description, action }: { tour?: string; icon: React.ElementType; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div data-tour={tour} className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-sand/70 text-ink/60">
        <Icon className="size-7" strokeWidth={1.6} />
      </span>
      <h3 className="mt-4 text-base font-extrabold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Table primitives with consistent density */
export function Table({ tour, className, ...props }: React.ComponentProps<"table"> & { tour?: string }) {
  return (
    <div data-tour={tour} className="overflow-x-auto">
      <table className={cn("w-full min-w-[40rem] border-collapse text-sm", className)} {...props} />
    </div>
  );
}

export function Th({ tour, className, ...props }: React.ComponentProps<"th"> & { tour?: string }) {
  return <th data-tour={tour} className={cn("whitespace-nowrap border-b border-border/70 bg-cream/60 px-4 py-3 text-start text-xs font-bold text-muted-foreground first:ps-5 last:pe-5", className)} {...props} />;
}

export function Td({ tour, className, ...props }: React.ComponentProps<"td"> & { tour?: string }) {
  return <td data-tour={tour} className={cn("border-b border-border/50 px-4 py-3 align-middle first:ps-5 last:pe-5", className)} {...props} />;
}

export function Tr({ tour, className, ...props }: React.ComponentProps<"tr"> & { tour?: string }) {
  return <tr data-tour={tour} className={cn("transition-colors last:[&>td]:border-b-0 hover:bg-cream/50", className)} {...props} />;
}

export function Thumb({ src, alt = "", className, sizes = "48px" }: { src?: string | null; alt?: string; className?: string; sizes?: string }) {
  return (
    <span className={cn("relative block size-11 shrink-0 overflow-hidden rounded-xl bg-sand/70", className)}>
      {src ? <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" /> : null}
    </span>
  );
}
