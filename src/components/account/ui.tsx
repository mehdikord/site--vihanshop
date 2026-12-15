import Image from "next/image";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, PackageCheck, PackageOpen, Truck, type LucideIcon } from "lucide-react";
import type { OrderThumb } from "@/lib/server/account";
import type { OrderStatus, PaymentStatus } from "@/lib/order-meta";
import { orderStatusMeta, paymentStatusMeta } from "@/lib/order-meta";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Page structure                                                      */
/* ------------------------------------------------------------------ */

export function PageTitle({ title, description, actions, back }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-3 inline-flex items-center gap-1 rounded-full text-sm font-bold text-muted-foreground transition hover:text-coral">
            <ChevronRight className="size-4" /> {back.label}
          </Link>
        )}
        <h1 className="text-[clamp(1.6rem,3.4vw,2.25rem)] font-black leading-tight tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-7 text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** The basic surface of the account area. */
export function Panel({ className, children, as: Tag = "section", ...props }: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "article" | "aside" }) {
  return (
    <Tag className={cn("rounded-[1.75rem] border border-border/80 bg-milk p-5 md:p-6", className)} {...props}>
      {children}
    </Tag>
  );
}

export function PanelHeader({ title, icon: Icon, action, className }: { title: React.ReactNode; icon?: LucideIcon; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-3", className)}>
      <h2 className="flex items-center gap-2.5 text-base font-black text-ink md:text-lg">
        {Icon && (
          <span className="grid size-9 place-items-center rounded-xl bg-sand text-ink">
            <Icon className="size-4.5" />
          </span>
        )}
        {title}
      </h2>
      {action}
    </div>
  );
}

export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-0.5 rounded-full text-sm font-bold text-coral transition hover:text-coral-dark", className)}>
      {children}
      <ChevronLeft className="size-4" />
    </Link>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center md:py-16">
      <span className="relative grid size-24 place-items-center">
        <span className="absolute inset-0 rotate-6 rounded-[2rem] bg-sand" />
        <span className="absolute inset-2 -rotate-3 rounded-[1.6rem] bg-coral-soft" />
        <Icon className="relative size-10 text-coral" strokeWidth={1.6} />
      </span>
      <h2 className="mt-6 text-lg font-black text-ink md:text-xl">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export const buttonClass = {
  primary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-coral px-6 text-sm font-extrabold text-white shadow-lg shadow-coral/25 transition hover:bg-ink active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
  dark: "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-extrabold text-white transition hover:bg-coral active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
  outline:
    "inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink/10 bg-milk px-5 text-sm font-bold text-ink transition hover:border-ink active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
  ghost: "inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-bold text-ink/75 transition hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-60",
};

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

const orderTone: Record<OrderStatus, string> = {
  pending: "bg-sand text-ink",
  processing: "bg-apricot/25 text-coral-dark",
  shipped: "bg-coral text-white",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-destructive/10 text-destructive",
};

const paymentTone: Record<PaymentStatus, string> = {
  unpaid: "bg-ink/[0.06] text-ink/70",
  paid: "bg-emerald-100 text-emerald-800",
  failed: "bg-destructive/10 text-destructive",
  refunded: "bg-sky-100 text-sky-800",
};

export function OrderStatusPill({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold", orderTone[status], className)}>
      <span className={cn("size-1.5 rounded-full bg-current", (status === "processing" || status === "shipped") && "animate-pulse")} />
      {orderStatusMeta[status].label}
    </span>
  );
}

export function PaymentPill({ status, className }: { status: PaymentStatus; className?: string }) {
  return <span className={cn("inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold", paymentTone[status], className)}>{paymentStatusMeta[status].label}</span>;
}

/* ------------------------------------------------------------------ */
/* Order bits                                                          */
/* ------------------------------------------------------------------ */

/** Overlapping product photos of an order. */
export function OrderThumbs({ thumbs, max = 4, size = "md" }: { thumbs: OrderThumb[]; max?: number; size?: "sm" | "md" }) {
  const shown = thumbs.slice(0, max);
  const rest = thumbs.length - shown.length;
  const box = size === "sm" ? "size-11 rounded-xl" : "size-14 rounded-2xl md:size-16";
  return (
    <div className="flex items-center ps-3">
      {shown.map((t, i) => (
        <span key={i} className={cn("relative -ms-3 shrink-0 overflow-hidden border-[3px] border-milk bg-sand", box)} style={{ zIndex: shown.length - i }} title={t.name}>
          {t.image ? <Image src={t.image} alt={t.name} fill sizes="64px" className="object-cover" /> : <PackageOpen className="absolute inset-0 m-auto size-5 text-ink/40" />}
          {t.quantity > 1 && <span className="absolute bottom-0 end-0 rounded-tl-lg bg-ink px-1 text-[0.6rem] font-bold leading-4 text-white">×{toFa(t.quantity)}</span>}
        </span>
      ))}
      {rest > 0 && <span className={cn("-ms-3 grid shrink-0 place-items-center border-[3px] border-milk bg-ink text-xs font-black text-white", box)}>+{toFa(rest)}</span>}
    </div>
  );
}

const STAGES: { status: OrderStatus; label: string; icon: LucideIcon }[] = [
  { status: "pending", label: "ثبت سفارش", icon: Check },
  { status: "processing", label: "آماده‌سازی", icon: PackageOpen },
  { status: "shipped", label: "ارسال شد", icon: Truck },
  { status: "delivered", label: "تحویل", icon: PackageCheck },
];

/** Shipping progress of an order: pending → processing → shipped → delivered. */
export function OrderTracker({ status, compact = false, className }: { status: OrderStatus; compact?: boolean; className?: string }) {
  if (status === "cancelled") {
    return <p className={cn("rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive", className)}>این سفارش لغو شده است و موجودی کالاها به انبار برگشته است.</p>;
  }
  const current = STAGES.findIndex((s) => s.status === status);
  const progress = (current / (STAGES.length - 1)) * 100;
  return (
    <ol className={cn("relative grid grid-cols-4", className)} aria-label="مراحل سفارش">
      {/* rail */}
      <span aria-hidden="true" className={cn("absolute inset-x-[12.5%] rounded-full bg-ink/10", compact ? "top-[1.05rem] h-1" : "top-[1.3rem] h-1.5")}>
        <span className="tracker-fill absolute inset-y-0 start-0 rounded-full bg-gradient-to-l from-coral to-apricot" style={{ width: `${progress}%` }} />
      </span>
      {STAGES.map((s, i) => {
        const done = i < current || status === "delivered";
        const active = i === current && status !== "delivered";
        return (
          <li key={s.status} className="relative flex flex-col items-center gap-2 text-center" aria-current={active ? "step" : undefined}>
            <span
              className={cn(
                "relative grid place-items-center rounded-full border-[3px] border-milk transition",
                compact ? "size-9" : "size-11",
                done ? "bg-ink text-white" : active ? "bg-coral text-white shadow-lg shadow-coral/40" : "bg-sand text-ink/35",
              )}
            >
              {active && <span className="absolute inset-0 animate-ping rounded-full bg-coral/30" />}
              {done ? <Check className="size-4" strokeWidth={3} /> : <s.icon className={compact ? "size-4" : "size-4.5"} />}
            </span>
            <span className={cn("text-[0.7rem] font-bold leading-tight md:text-xs", done || active ? "text-ink" : "text-muted-foreground")}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination                                                          */
/* ------------------------------------------------------------------ */

export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  const list = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1);
  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
      {page > 1 && (
        <Link href={href(page - 1)} className="grid size-11 place-items-center rounded-full bg-milk text-ink ring-1 ring-border transition hover:ring-ink" aria-label="صفحه‌ی قبل">
          <ChevronRight className="size-5" />
        </Link>
      )}
      {list.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && list[i - 1] !== p - 1 && <span className="px-1 text-muted-foreground">…</span>}
          <Link
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn("grid size-11 place-items-center rounded-full text-sm font-extrabold transition", p === page ? "bg-ink text-white" : "bg-milk text-ink ring-1 ring-border hover:ring-ink")}
          >
            {toFa(p)}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link href={href(page + 1)} className="grid size-11 place-items-center rounded-full bg-milk text-ink ring-1 ring-border transition hover:ring-ink" aria-label="صفحه‌ی بعد">
          <ChevronLeft className="size-5" />
        </Link>
      )}
    </nav>
  );
}
