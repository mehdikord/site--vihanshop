"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { logoutAction } from "@/app/(shop)/_actions/auth";
import { clearAccountState } from "@/lib/store";
import { cn } from "@/lib/utils";

export function LogoutButton({ className, label = "خروج از حساب" }: { className?: string; label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await logoutAction();
          clearAccountState();
          toast(res.message ?? "از حساب کاربری خارج شدید");
          router.replace("/");
          router.refresh();
        })
      }
      className={cn("inline-flex items-center font-bold text-destructive/85 transition hover:bg-destructive/[0.07] hover:text-destructive disabled:opacity-60", className)}
    >
      {pending ? <Loader2 className="size-5 animate-spin" /> : <LogOut className="size-5" />}
      {label}
    </button>
  );
}
