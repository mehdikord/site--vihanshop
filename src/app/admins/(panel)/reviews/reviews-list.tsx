"use client";

import * as React from "react";
import Link from "next/link";
import { BadgeCheck, Check, Loader2, MessageSquareReply, MessagesSquare, Star, Trash2, X } from "lucide-react";
import { ConfirmDialog, Modal, useAction } from "@/components/admin/controls";
import { Badge, Button, EmptyState, Field, Textarea, Thumb } from "@/components/admin/ui";
import { faRelative, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { deleteReviewsAction, replyReviewAction, setReviewStatusAction } from "./actions";

type Row = {
  id: number;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  status: "pending" | "approved" | "rejected";
  reply: string;
  ip: string;
  createdAt: string;
  product: { id: number; name: string; slug: string; image: string };
};

const statusMeta = {
  pending: { label: "در انتظار", tone: "warning" },
  approved: { label: "تاییدشده", tone: "success" },
  rejected: { label: "ردشده", tone: "danger" },
} as const;

export function ReviewsList({ rows }: { rows: Row[] }) {
  const [selected, setSelected] = React.useState<number[]>([]);
  const [replying, setReplying] = React.useState<Row | null>(null);
  const [deleting, setDeleting] = React.useState<number[] | null>(null);
  const action = useAction();

  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allSelected = rows.length > 0 && selected.length === rows.length;

  if (!rows.length) return <EmptyState tour="reviews-list" icon={MessagesSquare} title="نظری پیدا نشد" description="نظرهای جدید مشتریان اینجا نمایش داده می‌شوند." />;

  return (
    <>
      <div data-tour="reviews-bulk" className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-cream/40 px-5 py-2.5">
        <label data-tour="reviews-select" className="flex cursor-pointer items-center gap-2 text-xs font-bold text-muted-foreground">
          <input type="checkbox" className="size-4 accent-coral" checked={allSelected} onChange={() => setSelected(allSelected ? [] : rows.map((r) => r.id))} />
          انتخاب همه
        </label>
        {selected.length > 0 && (
          <>
            <span className="text-xs font-bold text-ink">· {toFa(selected.length)} مورد</span>
            <span className="flex-1" />
            <Button size="sm" variant="soft" disabled={action.pending} onClick={() => action.run(() => setReviewStatusAction(selected, "approved"), { onSuccess: () => setSelected([]) })}>
              <Check /> تایید
            </Button>
            <Button size="sm" variant="outline" disabled={action.pending} onClick={() => action.run(() => setReviewStatusAction(selected, "rejected"), { onSuccess: () => setSelected([]) })}>
              <X /> رد
            </Button>
            <Button size="sm" variant="danger" disabled={action.pending} onClick={() => setDeleting(selected)}>
              <Trash2 /> حذف
            </Button>
          </>
        )}
      </div>

      <ul data-tour="reviews-list" className="divide-y divide-border/60">
        {rows.map((r, i) => (
          <li key={r.id} data-tour={i === 0 ? "review-row" : undefined} className={cn("flex gap-4 px-5 py-4 transition-colors", selected.includes(r.id) && "bg-coral/[0.03]")}>
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-coral" checked={selected.includes(r.id)} onChange={() => toggle(r.id)} aria-label="انتخاب نظر" />
            <div className="min-w-0 flex-1">
              <div data-tour={i === 0 ? "review-meta" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-extrabold text-ink">{r.author}</span>
                {r.verified && (
                  <span className="inline-flex items-center gap-1 text-[0.7rem] font-bold text-emerald-700">
                    <BadgeCheck className="size-3.5" /> خریدار
                  </span>
                )}
                <span className="flex items-center gap-0.5" aria-label={`${r.rating} ستاره`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className={cn("size-3.5", i <= r.rating ? "fill-amber-400 text-amber-400" : "fill-ink/10 text-transparent")} />
                  ))}
                </span>
                <Badge tour={i === 0 ? "review-status" : undefined} tone={statusMeta[r.status].tone}>{statusMeta[r.status].label}</Badge>
                <span className="text-xs text-muted-foreground">
                  {r.city && `${r.city} · `}
                  {faRelative(r.createdAt)}
                  {r.ip && <span dir="ltr"> · {r.ip}</span>}
                </span>
              </div>
              {r.title && <p className="mt-2 text-sm font-bold text-ink">{r.title}</p>}
              <p className="mt-1 whitespace-pre-line text-sm leading-7 text-ink/80">{r.body}</p>
              {r.reply && (
                <div className="mt-2 rounded-xl border border-coral/15 bg-coral/[0.05] px-3 py-2 text-sm leading-7 text-ink/80">
                  <span className="text-xs font-extrabold text-coral">پاسخ شما: </span>
                  {r.reply}
                </div>
              )}
              <div data-tour={i === 0 ? "review-actions" : undefined} className="mt-3 flex flex-wrap items-center gap-2">
                <Link data-tour={i === 0 ? "review-product" : undefined} href={`/admins/products/${r.product.id}`} className="flex min-w-0 items-center gap-2 rounded-lg bg-ink/[0.04] py-1 pe-3 ps-1 text-xs font-bold text-ink hover:bg-ink/[0.07]">
                  <Thumb src={r.product.image} className="size-7 rounded-md" sizes="28px" />
                  <span className="truncate">{r.product.name}</span>
                </Link>
                <span className="flex-1" />
                {r.status !== "approved" && (
                  <Button size="sm" variant="soft" disabled={action.pending} onClick={() => action.run(() => setReviewStatusAction([r.id], "approved"))}>
                    <Check /> تایید
                  </Button>
                )}
                {r.status !== "rejected" && (
                  <Button size="sm" variant="outline" disabled={action.pending} onClick={() => action.run(() => setReviewStatusAction([r.id], "rejected"))}>
                    <X /> رد
                  </Button>
                )}
                <Button tour={i === 0 ? "review-reply" : undefined} size="sm" variant="ghost" onClick={() => setReplying(r)}>
                  <MessageSquareReply /> {r.reply ? "ویرایش پاسخ" : "پاسخ"}
                </Button>
                <Button tour={i === 0 ? "review-delete" : undefined} size="icon-sm" variant="ghost" className="hover:text-destructive" aria-label="حذف نظر" onClick={() => setDeleting([r.id])}>
                  <Trash2 />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <ReplyDialog key={replying?.id ?? "none"} row={replying} onClose={() => setReplying(null)} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={deleting && deleting.length > 1 ? `حذف ${toFa(deleting.length)} نظر؟` : "حذف این نظر؟"}
        pending={action.pending}
        onConfirm={() =>
          deleting &&
          action.run(() => deleteReviewsAction(deleting), {
            onSuccess: () => {
              setDeleting(null);
              setSelected([]);
            },
          })
        }
      />
    </>
  );
}

function ReplyDialog({ row, onClose }: { row: Row | null; onClose: () => void }) {
  const [reply, setReply] = React.useState(row?.reply ?? "");
  const { pending, errors, run } = useAction();
  const send = (approve: boolean) => row && run(() => replyReviewAction({ id: row.id, reply, approve }), { onSuccess: onClose });
  return (
    <Modal
      open={!!row}
      onOpenChange={(o) => !o && onClose()}
      title={`پاسخ به ${row?.author ?? ""}`}
      description="پاسخ شما زیر نظر مشتری در صفحه‌ی محصول نمایش داده می‌شود."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          {row?.status !== "approved" && (
            <Button variant="dark" disabled={pending} onClick={() => send(true)}>
              ثبت پاسخ و تایید نظر
            </Button>
          )}
          <Button disabled={pending} onClick={() => send(false)}>
            {pending && <Loader2 className="animate-spin" />}
            ثبت پاسخ
          </Button>
        </>
      }
    >
      {row && <blockquote className="mb-4 rounded-xl bg-cream/70 px-4 py-3 text-sm leading-7 text-ink/80">{row.body}</blockquote>}
      <Field label="متن پاسخ" error={errors.reply} hint="برای حذف پاسخ، متن را خالی کنید.">
        <Textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={3000} className="min-h-32" autoFocus />
      </Field>
    </Modal>
  );
}
