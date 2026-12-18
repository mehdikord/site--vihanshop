"use client";

import * as React from "react";
import { Copy, Eye, EyeOff, MoreVertical, Trash2 } from "lucide-react";
import { ConfirmDialog, useAction } from "@/components/admin/controls";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { deleteProductAction, duplicateProductAction, setProductStatusAction } from "./actions";

export function ProductRowActions({ id, name, status, tour }: { id: number; name: string; status: "draft" | "published"; tour?: string }) {
  const [confirm, setConfirm] = React.useState(false);
  const action = useAction();
  return (
    <>
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <button data-tour={tour} type="button" aria-label={`گزینه‌های ${name}`} className="grid size-8 place-items-center rounded-lg text-ink/60 hover:bg-ink/5 hover:text-ink">
            <MoreVertical className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem onSelect={() => action.run(() => setProductStatusAction(id, status === "published" ? "draft" : "published"))}>
            {status === "published" ? <EyeOff /> : <Eye />}
            {status === "published" ? "تبدیل به پیش‌نویس" : "انتشار"}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => action.run(() => duplicateProductAction(id))}>
            <Copy /> ساخت کپی
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirm(true)}>
            <Trash2 /> حذف محصول
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`حذف «${name}»؟`}
        description="محصول، تصاویر گالری (نه خود فایل‌ها) و نظراتش حذف می‌شوند. سفارش‌های قبلی دست‌نخورده باقی می‌مانند."
        pending={action.pending}
        onConfirm={() => action.run(() => deleteProductAction(id), { onSuccess: () => setConfirm(false) })}
      />
    </>
  );
}
