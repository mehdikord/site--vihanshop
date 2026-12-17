"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Printer, Save, Trash2 } from "lucide-react";
import { ConfirmDialog, useAction } from "@/components/admin/controls";
import { Button, Card, CardHeader, Field, Input, NativeSelect, Textarea } from "@/components/admin/ui";
import { canPayInInstallments } from "@/lib/payment";
import { ORDER_STATUSES, PAYMENT_STATUSES, orderStatusMeta, paymentStatusMeta, type OrderStatus, type PaymentStatus } from "@/lib/order-meta";
import { deleteOrderAction, updateOrderAction } from "../actions";

type Props = { id: number; paymentLink: string; paymentMethod: string; status: OrderStatus; paymentStatus: PaymentStatus; trackingCode: string; adminNote: string };

export function OrderControls({ order }: { order: Props }) {
  const router = useRouter();
  const [status, setStatus] = React.useState(order.status);
  const [paymentStatus, setPaymentStatus] = React.useState(order.paymentStatus);
  const [paymentLink, setPaymentLink] = React.useState(order.paymentLink);
  const [trackingCode, setTrackingCode] = React.useState(order.trackingCode);
  const [adminNote, setAdminNote] = React.useState(order.adminNote);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const save = useAction();
  const remove = useAction();

  const cancelling = status === "cancelled" && order.status !== "cancelled";
  const reviving = status !== "cancelled" && order.status === "cancelled";

  return (
    <div className="space-y-6 xl:sticky xl:top-20">
      <Card>
        <CardHeader title="مدیریت سفارش" />
        <form
          className="space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            const link = canPayInInstallments({ status, paymentStatus, paymentMethod: order.paymentMethod }) ? paymentLink : "";
            save.run(() => updateOrderAction({ id: order.id, status, paymentStatus, paymentLink: link, trackingCode, adminNote }));
          }}
        >
          <Field label="وضعیت سفارش" error={save.errors.status}>
            <NativeSelect value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {orderStatusMeta[s].label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          {cancelling && <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-800">با لغو سفارش، موجودی کالاهای آن به انبار برمی‌گردد.</p>}
          {reviving && <p className="rounded-lg bg-sky-500/10 px-3 py-2 text-xs leading-5 text-sky-800">با فعال‌سازی دوباره، موجودی کالاها دوباره رزرو می‌شود.</p>}
          <Field label="وضعیت پرداخت" error={save.errors.paymentStatus}>
            <NativeSelect value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {paymentStatusMeta[s].label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          {canPayInInstallments({ status, paymentStatus, paymentMethod: order.paymentMethod }) && (
            <Field label="لینک پرداخت اسنپ‌پی" error={save.errors.paymentLink} hint="لینک اختصاصی با مبلغ نهایی همین سفارش را وارد کنید. پس از ذخیره فقط در حساب خریدار نمایش داده می‌شود. برای حذف، فیلد را خالی کنید.">
              <Input type="url" dir="ltr" value={paymentLink} onChange={(e) => setPaymentLink(e.target.value)} maxLength={1024} placeholder="https://…snapppay.ir/…" />
            </Field>
          )}
          <Field label="کد رهگیری مرسوله" error={save.errors.trackingCode}>
            <Input dir="ltr" value={trackingCode} onChange={(e) => setTrackingCode(e.target.value)} maxLength={60} />
          </Field>
          <Field label="یادداشت داخلی" hint="فقط برای مدیران قابل مشاهده است." error={save.errors.adminNote}>
            <Textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} maxLength={5000} />
          </Field>
          <Button type="submit" className="w-full" disabled={save.pending}>
            {save.pending ? <Loader2 className="animate-spin" /> : <Save />}
            ذخیره تغییرات
          </Button>
        </form>
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => window.print()}>
          <Printer /> چاپ
        </Button>
        {order.status === "cancelled" && (
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 /> حذف سفارش
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="حذف سفارش لغوشده؟"
        pending={remove.pending}
        onConfirm={() => remove.run(() => deleteOrderAction(order.id), { onSuccess: () => router.replace("/admins/orders") })}
      />
    </div>
  );
}
