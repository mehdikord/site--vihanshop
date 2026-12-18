"use client";

import * as React from "react";
import { Copy, Inbox, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog, Modal, useAction } from "@/components/admin/controls";
import { Badge, Button, EmptyState } from "@/components/admin/ui";
import { faDateTime, faRelative, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { deleteMessagesAction, markMessagesAction, openMessageAction } from "./actions";

type Row = { id: number; name: string; phone: string; topic: string; message: string; isRead: boolean; ip: string; createdAt: string };

export function MessagesList({ rows }: { rows: Row[] }) {
  const [selected, setSelected] = React.useState<number[]>([]);
  const [viewing, setViewing] = React.useState<Row | null>(null);
  const [deleting, setDeleting] = React.useState<number[] | null>(null);
  const action = useAction();

  if (!rows.length) return <EmptyState tour="messages-list" icon={Inbox} title="پیامی پیدا نشد" description="پیام‌های فرم تماس اینجا نمایش داده می‌شوند." />;

  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allSelected = selected.length === rows.length;
  const open = (r: Row) => {
    setViewing(r);
    if (!r.isRead) void openMessageAction(r.id);
  };
  const clear = { onSuccess: () => setSelected([]) };

  return (
    <>
      <div data-tour="messages-bulk" className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-cream/40 px-5 py-2.5">
        <label data-tour="messages-select" className="flex cursor-pointer items-center gap-2 text-xs font-bold text-muted-foreground">
          <input type="checkbox" className="size-4 accent-coral" checked={allSelected} onChange={() => setSelected(allSelected ? [] : rows.map((r) => r.id))} />
          انتخاب همه
        </label>
        {selected.length > 0 && (
          <>
            <span className="text-xs font-bold text-ink">· {toFa(selected.length)} مورد</span>
            <span className="flex-1" />
            <Button size="sm" variant="soft" disabled={action.pending} onClick={() => action.run(() => markMessagesAction(selected, true), clear)}>
              <MailOpen /> خوانده شد
            </Button>
            <Button size="sm" variant="outline" disabled={action.pending} onClick={() => action.run(() => markMessagesAction(selected, false), clear)}>
              <Mail /> خوانده‌نشده
            </Button>
            <Button size="sm" variant="danger" disabled={action.pending} onClick={() => setDeleting(selected)}>
              <Trash2 /> حذف
            </Button>
          </>
        )}
      </div>

      <ul data-tour="messages-list" className="divide-y divide-border/60">
        {rows.map((r, i) => (
          <li key={r.id} data-tour={i === 0 ? "message-row" : undefined} className={cn("flex items-start gap-4 px-5 py-3.5 transition-colors hover:bg-cream/40", selected.includes(r.id) && "bg-coral/[0.03]")}>
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-coral" checked={selected.includes(r.id)} onChange={() => toggle(r.id)} aria-label={`انتخاب پیام ${r.name}`} />
            <button data-tour={i === 0 ? "message-open" : undefined} type="button" onClick={() => open(r)} className="min-w-0 flex-1 text-start">
              <span data-tour={i === 0 ? "message-meta" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {!r.isRead && <span className="size-2 rounded-full bg-coral" aria-label="خوانده‌نشده" />}
                <span className={cn("text-ink", r.isRead ? "font-bold" : "font-black")}>{r.name}</span>
                <Badge tone="neutral">{r.topic}</Badge>
                <span className="ms-auto text-xs text-muted-foreground">{faRelative(r.createdAt)}</span>
              </span>
              <span className={cn("mt-1 line-clamp-1 text-sm", r.isRead ? "text-muted-foreground" : "text-ink/80")}>{r.message}</span>
            </button>
          </li>
        ))}
      </ul>

      <Modal
        open={!!viewing}
        onOpenChange={(o) => !o && setViewing(null)}
        title={viewing ? `پیام ${viewing.name}` : ""}
        description={viewing ? `${viewing.topic} · ${faDateTime(viewing.createdAt)}` : undefined}
        footer={
          viewing && (
            <>
              <Button
                variant="outline"
                className="hover:text-destructive"
                onClick={() => {
                  setDeleting([viewing.id]);
                }}
              >
                <Trash2 /> حذف
              </Button>
              <span className="flex-1" />
              <a href={`tel:${viewing.phone}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-coral px-4 text-sm font-bold text-white hover:bg-coral/90">
                <Phone className="size-4" /> تماس
              </a>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-cream/70 px-4 py-3 text-sm">
              <Phone className="size-4 text-muted-foreground" />
              <span dir="ltr" className="font-bold text-ink">
                {toFa(viewing.phone)}
              </span>
              <button
                type="button"
                className="ms-auto rounded-md p-1 text-muted-foreground hover:bg-ink/5 hover:text-ink"
                aria-label="کپی شماره"
                onClick={() => navigator.clipboard.writeText(viewing.phone).then(() => toast.success("شماره کپی شد"))}
              >
                <Copy className="size-4" />
              </button>
            </div>
            <p className="whitespace-pre-line break-words text-sm leading-8 text-ink/85">{viewing.message}</p>
            {viewing.ip && (
              <p className="text-xs text-muted-foreground">
                IP: <span dir="ltr">{viewing.ip}</span>
              </p>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={deleting && deleting.length > 1 ? `حذف ${toFa(deleting.length)} پیام؟` : "حذف این پیام؟"}
        pending={action.pending}
        onConfirm={() =>
          deleting &&
          action.run(() => deleteMessagesAction(deleting), {
            onSuccess: () => {
              setDeleting(null);
              setSelected([]);
              setViewing(null);
            },
          })
        }
      />
    </>
  );
}
