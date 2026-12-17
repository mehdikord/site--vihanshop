export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const;
export const PAYMENT_METHODS = ["online", "snapppay", "card"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PaymentMethodId = (typeof PAYMENT_METHODS)[number];

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "brand" | "dark";

export const orderStatusMeta: Record<OrderStatus, { label: string; tone: Tone }> = {
  pending: { label: "در انتظار بررسی", tone: "warning" },
  processing: { label: "در حال آماده‌سازی", tone: "info" },
  shipped: { label: "ارسال شده", tone: "brand" },
  delivered: { label: "تحویل شده", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};

export const paymentStatusMeta: Record<PaymentStatus, { label: string; tone: Tone }> = {
  unpaid: { label: "پرداخت نشده", tone: "neutral" },
  paid: { label: "پرداخت شده", tone: "success" },
  failed: { label: "ناموفق", tone: "danger" },
  refunded: { label: "بازگشت وجه", tone: "info" },
};

export const paymentMethods: { id: PaymentMethodId; title: string; desc: string }[] = [
  { id: "online", title: "پرداخت اینترنتی", desc: "هماهنگی پرداخت پس از ثبت سفارش" },
  { id: "snapppay", title: "پرداخت قسطی اسنپ‌پی", desc: "دریافت لینک پرداخت پس از ثبت سفارش" },
  { id: "card", title: "کارت به کارت", desc: "ارسال رسید پس از ثبت سفارش" },
];

export const paymentMethodTitle = (id: string) => paymentMethods.find((m) => m.id === id)?.title ?? id;
