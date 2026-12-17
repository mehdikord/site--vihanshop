"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LayoutGrid, Loader2, LogOut, MapPin, Package, User, UserRound } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/app/(shop)/_actions/auth";
import { formatMobile, initialOf } from "@/lib/account";
import { clearAccountState, useAuth } from "@/lib/store";
import { toFa } from "@/lib/format";

const items = [
  { href: "/users", label: "پیشخوان حساب", icon: LayoutGrid },
  { href: "/users/orders", label: "سفارش‌های من", icon: Package },
  { href: "/users/wishlist", label: "علاقه‌مندی‌ها", icon: Heart },
  { href: "/users/addresses", label: "نشانی‌ها", icon: MapPin },
  { href: "/users/profile", label: "اطلاعات حساب", icon: UserRound },
];

export function UserMenu() {
  const user = useAuth((s) => s.user);
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();

  if (!user) {
    const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
    return (
      <Link
        href={`/login${next}`}
        className="flex size-10 shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-bold whitespace-nowrap text-ink transition hover:bg-coral-soft/60 lg:h-11 lg:w-auto lg:px-2"
        aria-label="ورود یا ثبت‌نام"
      >
        <span className="grid size-9 place-items-center rounded-full lg:bg-coral-soft/50"><User className="size-5" /></span>
        <span className="hidden lg:inline">ورود / ثبت‌نام</span>
      </Link>
    );
  }

  const logout = () =>
    start(async () => {
      await logoutAction();
      clearAccountState();
      toast("از حساب کاربری خارج شدید");
      if (pathname.startsWith("/users") || pathname.startsWith("/checkout")) router.replace("/");
      router.refresh();
    });

  return (
    <DropdownMenu dir="rtl" modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="حساب کاربری"
          className="flex h-11 shrink-0 items-center gap-2 rounded-full p-1 pe-1 text-sm font-bold text-ink transition hover:bg-ink/5 data-[state=open]:bg-ink/5 md:pe-3.5"
        >
          <span className="grid size-9 place-items-center rounded-full bg-coral font-display text-lg leading-none text-white">{initialOf(user)}</span>
          <span className="hidden max-w-24 truncate lg:inline">{user.firstName || "حساب من"}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-[1.5rem] border-border bg-milk p-2">
        <DropdownMenuLabel className="rounded-2xl bg-cream px-3 py-3">
          <span className="block truncate text-sm font-black text-ink">{user.fullName || "کاربر ویهان"}</span>
          <span dir="ltr" className="block text-end text-xs font-semibold tracking-wider text-muted-foreground">
            {toFa(formatMobile(user.phone))}
          </span>
        </DropdownMenuLabel>
        <div className="py-1">
          {items.map((item) => (
            <DropdownMenuItem key={item.href} asChild className="h-11 gap-3 rounded-xl px-3 text-sm font-bold text-ink focus:bg-cream">
              <Link href={item.href}>
                <item.icon className="size-4.5 text-ink/60" />
                {item.label}
              </Link>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator className="bg-border" />
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            logout();
          }}
          disabled={pending}
          className="h-11 gap-3 rounded-xl px-3 text-sm font-bold text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          {pending ? <Loader2 className="size-4.5 animate-spin" /> : <LogOut className="size-4.5" />}
          خروج از حساب
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
