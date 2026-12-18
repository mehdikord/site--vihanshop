"use client";

import * as React from "react";
import { Eye, EyeOff, LogOut, Loader2, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { DeleteButton, Modal, Switch, useAction } from "@/components/admin/controls";
import { Badge, Button, Card, Field, Input, PageHeader, Table, Td, Th, Tr } from "@/components/admin/ui";
import { faRelative, toFa } from "@/lib/format";
import { deleteManagerAction, revokeManagerSessionsAction, saveManagerAction } from "./actions";

type Row = { id: number; name: string; phone: string; isActive: boolean; lastLoginAt: string | null; lastLoginIp: string; createdAt: string; sessions: number; posts: number };

export function ManagersManager({ rows, meId }: { rows: Row[]; meId: number }) {
  const [editing, setEditing] = React.useState<Row | "new" | null>(null);
  const revoke = useAction();
  return (
    <>
      <PageHeader tour="managers"
        title="مدیران"
        description="افرادی که به پنل مدیریت دسترسی دارند؛ ورود با شماره موبایل و رمز عبور."
        actions={
          <Button tour="new-manager" onClick={() => setEditing("new")}>
            <Plus /> مدیر جدید
          </Button>
        }
      />
      <Card>
        <Table className="min-w-[44rem]">
          <thead data-tour="managers-list">
            <tr>
              <Th>مدیر</Th>
              <Th>آخرین ورود</Th>
              <Th className="text-center">نشست فعال</Th>
              <Th>وضعیت</Th>
              <Th className="w-32" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const self = r.id === meId;
              return (
                <Tr tour={i === 0 ? "manager-row" : undefined} key={r.id}>
                  <Td tour={i === 0 ? "manager-identity" : undefined}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-black text-white">{r.name.trim().charAt(0) || "؟"}</span>
                      <div>
                        <p className="flex items-center gap-2 font-extrabold text-ink">
                          {r.name}
                          {self && <Badge tone="brand">شما</Badge>}
                        </p>
                        <p className="text-xs text-muted-foreground" dir="ltr">
                          {toFa(r.phone)}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "manager-login" : undefined} className="text-xs text-muted-foreground">
                    {r.lastLoginAt ? (
                      <>
                        {faRelative(r.lastLoginAt)}
                        {r.lastLoginIp && (
                          <span dir="ltr" className="block">
                            {r.lastLoginIp}
                          </span>
                        )}
                      </>
                    ) : (
                      "هرگز"
                    )}
                  </Td>
                  <Td tour={i === 0 ? "manager-sessions" : undefined} className="text-center font-bold">{toFa(r.sessions)}</Td>
                  <Td tour={i === 0 ? "manager-status" : undefined}>
                    <Badge tone={r.isActive ? "success" : "neutral"} dot>
                      {r.isActive ? "فعال" : "غیرفعال"}
                    </Badge>
                  </Td>
                  <Td tour={i === 0 ? "manager-actions" : undefined}>
                    <div className="flex justify-end gap-1">
                      {r.sessions > (self ? 1 : 0) && (
                        <Button
                          tour={i === 0 ? "manager-revoke" : undefined}
                          variant="ghost"
                          size="icon-sm"
                          title={self ? "خروج از دستگاه‌های دیگر" : "خروج از همه‌ی دستگاه‌ها"}
                          aria-label={self ? "خروج از دستگاه‌های دیگر" : `خروج ${r.name} از همه‌ی دستگاه‌ها`}
                          disabled={revoke.pending}
                          onClick={() => revoke.run(() => revokeManagerSessionsAction(r.id))}
                        >
                          <LogOut />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" aria-label={`ویرایش ${r.name}`} onClick={() => setEditing(r)}>
                        <Pencil />
                      </Button>
                      {!self && (
                        <DeleteButton
                          tour={i === 0 ? "manager-delete" : undefined}
                          action={() => deleteManagerAction(r.id)}
                          title={`حذف مدیر «${r.name}»؟`}
                          description={r.posts ? `${toFa(r.posts)} مقاله‌ی این مدیر بدون نویسنده باقی می‌ماند. برای قطع موقت دسترسی، حساب را غیرفعال کنید.` : "برای قطع موقت دسترسی، حساب را غیرفعال کنید."}
                          className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          <span className="sr-only">حذف {r.name}</span>
                        </DeleteButton>
                      )}
                    </div>
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
      <p data-tour="manager-security" className="mt-4 flex items-start gap-2 text-xs leading-6 text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
        تغییر رمز عبور یا غیرفعال کردن یک مدیر، او را بلافاصله از همه‌ی دستگاه‌ها خارج می‌کند. رمزها به‌صورت هش‌شده (bcrypt) ذخیره می‌شوند.
      </p>
      <ManagerDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} editing={editing} self={editing !== "new" && editing?.id === meId} onClose={() => setEditing(null)} />
    </>
  );
}

function ManagerDialog({ editing, self, onClose }: { editing: Row | "new" | null; self: boolean; onClose: () => void }) {
  const row = editing && editing !== "new" ? editing : null;
  const [name, setName] = React.useState(row?.name ?? "");
  const [phone, setPhone] = React.useState(row?.phone ?? "");
  const [password, setPassword] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [isActive, setIsActive] = React.useState(row?.isActive ?? true);
  const { pending, errors, run } = useAction();

  return (
    <Modal
      open={editing !== null}
      onOpenChange={(o) => !o && onClose()}
      title={row ? `ویرایش «${row.name}»` : "مدیر جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="manager-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            ذخیره
          </Button>
        </>
      }
    >
      <form
        id="manager-form"
        className="space-y-4"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveManagerAction({ id: row?.id ?? "", name, phone, password, isActive }), { onSuccess: onClose });
        }}
      >
        <Field tour="manager-name" label="نام و نام خانوادگی" required error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus />
        </Field>
        <Field tour="manager-phone" label="شماره موبایل (نام کاربری)" required error={errors.phone}>
          <Input dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={11} placeholder="09xxxxxxxxx" autoComplete="off" />
        </Field>
        {!self && (
          <Field tour="manager-password" label={row ? "رمز عبور جدید" : "رمز عبور"} required={!row} error={errors.password} hint={row ? "خالی بگذارید تا رمز فعلی تغییر نکند. حداقل ۸ کاراکتر." : "حداقل ۸ کاراکتر"}>
            <div className="relative">
              <Input dir="ltr" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} autoComplete="new-password" className="pe-10" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 end-0 grid w-10 place-items-center text-muted-foreground hover:text-ink" aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>
        )}
        {self ? (
          <p className="rounded-xl bg-cream/70 px-4 py-3 text-xs leading-6 text-muted-foreground">رمز عبور خودتان را از صفحه‌ی «حساب من» تغییر دهید.</p>
        ) : (
          <Switch tour="manager-active" checked={isActive} onChange={setIsActive} label="حساب فعال" description="مدیر غیرفعال نمی‌تواند وارد پنل شود." />
        )}
      </form>
    </Modal>
  );
}
