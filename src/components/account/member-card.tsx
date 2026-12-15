import Link from "next/link";
import { Pencil } from "lucide-react";
import { LogoMark } from "@/components/layout/logo";
import { formatMobile, initialOf } from "@/lib/account";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

type Member = { firstName: string; lastName: string; fullName: string; phone: string; memberSince: string };

const sinceFmt = new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long" });

/** The customer's "store card": the identity anchor of the account area. */
export function MemberCard({ member, className }: { member: Member; className?: string }) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-[1.75rem] bg-ink p-6 text-cream shadow-[0_30px_60px_-36px_rgba(31,25,21,0.9)]", className)}>
      {/* warm light + vase watermark */}
      <span aria-hidden="true" className="absolute -start-16 -top-20 -z-10 size-56 rounded-full bg-coral/60 blur-3xl" />
      <span aria-hidden="true" className="absolute -bottom-24 end-6 -z-10 size-44 rounded-full bg-apricot/25 blur-3xl" />
      <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute -bottom-10 -end-8 -z-10 size-48 -rotate-12 text-white/[0.05]">
        <path
          fill="currentColor"
          d="M19 10h10v3.2c0 1.6.7 3 1.9 4.1 2.6 2.4 4.1 5.6 4.1 9.2 0 6.4-4.9 11.5-11 11.5S13 32.9 13 26.5c0-3.6 1.5-6.8 4.1-9.2 1.2-1.1 1.9-2.5 1.9-4.1V10Z"
        />
      </svg>

      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-bold text-cream/60">کارت عضویت ویهان</span>
        <LogoMark className="size-8" />
      </div>

      <div className="mt-7 flex items-center gap-3.5">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-coral font-display text-3xl leading-none text-white shadow-lg shadow-coral/40">{initialOf(member)}</span>
        <div className="min-w-0">
          <p className="truncate font-display text-[1.7rem] leading-[1.3]">{member.fullName || "کاربر ویهان"}</p>
          <p dir="ltr" className="text-end text-sm font-semibold tracking-[0.14em] text-cream/65">
            {toFa(formatMobile(member.phone))}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-dashed border-white/15 pt-4 text-xs">
        <span className="text-cream/60">
          عضو از <b className="font-extrabold text-cream">{sinceFmt.format(new Date(member.memberSince))}</b>
        </span>
        <Link href="/users/profile" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/10 px-3 font-bold text-cream transition hover:bg-white hover:text-ink">
          <Pencil className="size-3.5" />
          {member.fullName ? "ویرایش" : "تکمیل نام"}
        </Link>
      </div>
    </div>
  );
}

/** Slim version above the pill navigation on phones. */
export function MemberStrip({ member }: { member: Member }) {
  return (
    <div className="relative isolate flex items-center gap-3 overflow-hidden rounded-[1.5rem] bg-ink p-3.5 pe-4 text-cream lg:hidden">
      <span aria-hidden="true" className="absolute -start-10 -top-14 -z-10 size-36 rounded-full bg-coral/55 blur-3xl" />
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-coral font-display text-2xl leading-none text-white">{initialOf(member)}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-xl leading-[1.35]">{member.fullName || "کاربر ویهان"}</p>
        <p className="text-xs text-cream/60">
          <span dir="ltr" className="tracking-wider">
            {toFa(formatMobile(member.phone))}
          </span>
        </p>
      </div>
      <Link href="/users/profile" aria-label="ویرایش اطلاعات حساب" className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 transition hover:bg-white hover:text-ink">
        <Pencil className="size-4" />
      </Link>
    </div>
  );
}
