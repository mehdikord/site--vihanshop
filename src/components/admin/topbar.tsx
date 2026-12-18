"use client";

import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ChevronDown, KeyRound, LogOut, Store } from "lucide-react";
import { logoutAction } from "@/app/admins/auth-actions";
import { toFa } from "@/lib/format";
import { MobileNav, type NavBadges } from "./sidebar";

export function Topbar({ admin, badges }: { admin: { name: string; phone: string }; badges: NavBadges }) {
  const initial = admin.name.trim().charAt(0) || "م";
  const item = "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm font-semibold text-ink outline-none data-[highlighted]:bg-cream";

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-[#f6f2ec]/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 md:px-8">
        <MobileNav badges={badges} />
        <div className="flex-1" />

        <Link data-tour="top-shop" href="/" target="_blank" className="hidden h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink/70 transition hover:bg-ink/5 hover:text-ink sm:flex">
          <Store className="size-4" /> فروشگاه
        </Link>

        <DropdownMenu.Root dir="rtl">
          <DropdownMenu.Trigger data-tour="account" className="flex h-11 items-center gap-2.5 rounded-xl ps-1.5 pe-2.5 outline-none transition hover:bg-ink/5 focus-visible:ring-4 focus-visible:ring-coral/20">
            <span className="grid size-8 place-items-center rounded-lg bg-coral text-sm font-black text-white">{initial}</span>
            <span className="hidden text-start leading-tight sm:block">
              <span className="block text-sm font-bold text-ink">{admin.name}</span>
              <span className="block text-[0.7rem] text-muted-foreground" dir="ltr">
                {toFa(admin.phone)}
              </span>
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="z-50 min-w-52 rounded-2xl border border-border bg-white p-1.5 shadow-[0_20px_50px_-20px_rgba(31,25,21,0.35)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
              <DropdownMenu.Item asChild className={item}>
                <Link href="/admins/profile">
                  <KeyRound className="size-4 text-muted-foreground" /> حساب من و تغییر رمز
                </Link>
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item className={`${item} text-destructive`} onSelect={() => void logoutAction()}>
                <LogOut className="size-4" /> خروج از حساب
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
