"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, Pencil, Plus, Trash2, Truck } from "lucide-react";
import { DeleteButton, Modal, Switch, useAction } from "@/components/admin/controls";
import { Badge, Button, Card, EmptyState, Field, Input, PageHeader, Table, Td, Th, Tr } from "@/components/admin/ui";
import { formatNumber, toEn, toFa } from "@/lib/format";
import { deleteShippingAction, saveShippingAction, toggleShippingAction } from "./actions";

type Row = { id: number; code: string; title: string; description: string; price: number; eta: string; sortOrder: number; isActive: boolean; ordersCount: number };

export function ShippingManager({ rows, freeThreshold }: { rows: Row[]; freeThreshold: number }) {
  const [editing, setEditing] = React.useState<Row | "new" | null>(null);
  const toggle = useAction();
  return (
    <>
      <PageHeader tour="shipping"
        title="روش‌های ارسال"
        description={
          freeThreshold > 0 ? (
            <>
              سفارش‌های بالای {formatNumber(freeThreshold)} تومان رایگان ارسال می‌شوند (
              <Link href="/admins/settings" className="font-bold text-coral hover:underline">
                تغییر در تنظیمات
              </Link>
              ).
            </>
          ) : (
            "ارسال رایگان غیرفعال است."
          )
        }
        actions={
          <Button tour="new-shipping" onClick={() => setEditing("new")}>
            <Plus /> روش ارسال جدید
          </Button>
        }
      />
      <Card>
        {rows.length === 0 ? (
          <EmptyState tour="shipping-list" icon={Truck} title="هیچ روش ارسالی تعریف نشده" description="بدون روش ارسال فعال، امکان ثبت سفارش وجود ندارد." />
        ) : (
          <Table>
            <thead data-tour="shipping-list">
              <tr>
                <Th>روش ارسال</Th>
                <Th>هزینه (تومان)</Th>
                <Th>زمان تحویل</Th>
                <Th className="text-center">سفارش‌ها</Th>
                <Th>وضعیت</Th>
                <Th className="w-24" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <Tr tour={i === 0 ? "shipping-row" : undefined} key={r.id}>
                  <Td tour={i === 0 ? "shipping-name" : undefined}>
                    <p className="font-extrabold text-ink">{r.title}</p>
                    <p className="text-xs text-muted-foreground">
                      <span dir="ltr">{r.code}</span>
                      {r.description && ` · ${r.description}`}
                    </p>
                  </Td>
                  <Td className="font-bold">{r.price ? formatNumber(r.price) : "رایگان"}</Td>
                  <Td className="text-muted-foreground">{r.eta || "—"}</Td>
                  <Td className="text-center">{toFa(r.ordersCount)}</Td>
                  <Td tour={i === 0 ? "shipping-status" : undefined}>
                    <div className="flex items-center gap-2">
                      <Switch checked={r.isActive} disabled={toggle.pending} onChange={(v) => toggle.run(() => toggleShippingAction(r.id, v))} />
                      <Badge tone={r.isActive ? "success" : "neutral"}>{r.isActive ? "فعال" : "غیرفعال"}</Badge>
                    </div>
                  </Td>
                  <Td tour={i === 0 ? "shipping-actions" : undefined}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`ویرایش ${r.title}`} onClick={() => setEditing(r)}>
                        <Pencil />
                      </Button>
                      <DeleteButton
                        action={() => deleteShippingAction(r.id)}
                        title={`حذف «${r.title}»؟`}
                        description="سفارش‌های قبلی عنوان روش ارسال را حفظ می‌کنند. برای پنهان کردن موقت، آن را غیرفعال کنید."
                        className="grid size-8 place-items-center rounded-lg text-ink/60 transition hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                        <span className="sr-only">حذف {r.title}</span>
                      </DeleteButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
      <ShippingDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} editing={editing} onClose={() => setEditing(null)} nextOrder={rows.length} />
    </>
  );
}

function ShippingDialog({ editing, onClose, nextOrder }: { editing: Row | "new" | null; onClose: () => void; nextOrder: number }) {
  const row = editing && editing !== "new" ? editing : null;
  const [f, setF] = React.useState({
    code: row?.code ?? "",
    title: row?.title ?? "",
    description: row?.description ?? "",
    price: row?.price ?? 0,
    eta: row?.eta ?? "",
    sortOrder: String(row?.sortOrder ?? nextOrder),
    isActive: row?.isActive ?? true,
  });
  const { pending, errors, run } = useAction();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  return (
    <Modal
      open={editing !== null}
      onOpenChange={(o) => !o && onClose()}
      title={row ? `ویرایش «${row.title}»` : "روش ارسال جدید"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            انصراف
          </Button>
          <Button type="submit" form="shipping-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            ذخیره
          </Button>
        </>
      }
    >
      <form
        id="shipping-form"
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveShippingAction({ id: row?.id ?? "", ...f }), { onSuccess: onClose });
        }}
      >
        <Field tour="shipping-title" label="عنوان" required error={errors.title} className="sm:col-span-2">
          <Input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={100} autoFocus placeholder="مثلاً پست پیشتاز" />
        </Field>
        <Field tour="shipping-code" label="کد (انگلیسی)" required error={errors.code} hint="برای آیکن: post، tipax یا courier">
          <Input dir="ltr" value={f.code} onChange={(e) => set("code", e.target.value.toLowerCase())} maxLength={40} placeholder="post" />
        </Field>
        <Field tour="shipping-price" label="هزینه (تومان)" required error={errors.price}>
          <Input
            dir="ltr"
            inputMode="numeric"
            value={f.price ? f.price.toLocaleString("en-US") : "0"}
            onChange={(e) => set("price", Math.min(100_000_000, Number(toEn(e.target.value).replace(/\D/g, "")) || 0))}
          />
        </Field>
        <Field tour="shipping-description" label="توضیح کوتاه" error={errors.description} className="sm:col-span-2">
          <Input value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={255} placeholder="مثلاً ارسال به سراسر کشور" />
        </Field>
        <Field tour="shipping-eta" label="زمان تحویل" error={errors.eta}>
          <Input value={f.eta} onChange={(e) => set("eta", e.target.value)} maxLength={100} placeholder="مثلاً ۲ تا ۴ روز کاری" />
        </Field>
        <Field tour="shipping-order" label="ترتیب نمایش" error={errors.sortOrder}>
          <Input type="number" dir="ltr" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
        </Field>
        <Switch tour="shipping-active" className="sm:col-span-2" checked={f.isActive} onChange={(v) => set("isActive", v)} label="فعال" description="فقط روش‌های فعال در صفحه‌ی تکمیل خرید نمایش داده می‌شوند." />
      </form>
    </Modal>
  );
}
