import type { PaymentMethodId } from "./order-meta";
import { toFa } from "./format";

export const pricingPolicies = {
  standard: "بدون تغییر قیمت",
  cashDiscount: "تخفیف پرداخت نقدی",
  installmentFee: "کارمزد خرید اقساطی",
} as const;

export type PricingPolicy = {
  pricingPolicy: keyof typeof pricingPolicies;
  cashDiscountPercent: number;
  installmentFeePercent: number;
};

// Amounts are in tomans. Apply one policy to discounted goods, never to shipping.
export function paymentQuote(goods: number, shipping: number, method: PaymentMethodId, policy: PricingPolicy) {
  const installment = method === "snapppay";
  const cashDiscount = !installment && policy.pricingPolicy === "cashDiscount"
    ? Math.round(goods * policy.cashDiscountPercent / 100) : 0;
  const installmentFee = installment && policy.pricingPolicy === "installmentFee"
    ? Math.round(goods * policy.installmentFeePercent / 100) : 0;
  const total = goods - cashDiscount + installmentFee + shipping;
  return { cashDiscount, installmentFee, total };
}

export function paymentTerms(method: PaymentMethodId, policy: PricingPolicy) {
  if (method === "snapppay") {
    return policy.pricingPolicy === "installmentFee"
      ? `۴ قسط با ${toFa(policy.installmentFeePercent)}٪ کارمزد روی مبلغ کالاها`
      : "۴ قسط، بدون هزینه اضافه از طرف فروشگاه";
  }
  return policy.pricingPolicy === "cashDiscount" ? `${toFa(policy.cashDiscountPercent)}٪ تخفیف نقدی روی مبلغ کالاها` : "";
}

export function installmentContact(whatsapp: string, orderNumber?: string) {
  if (!whatsapp) return "";
  const message = orderNumber
    ? `سلام، لطفاً لینک پرداخت اسنپ‌پی سفارش ${orderNumber} را برایم ارسال کنید.`
    : "سلام، برای خرید اقساطی با اسنپ‌پی راهنمایی می‌خواهم.";
  return `${whatsapp}?text=${encodeURIComponent(message)}`;
}

export function validSnappPayLink(value: string) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password && !url.port &&
    /(^|\.)snapppay\.ir$/.test(url.hostname) && (url.pathname !== "/" || !!url.search);
}

export function canPayInInstallments(order: { paymentMethod: string; status: string; paymentStatus: string }) {
  return order.paymentMethod === "snapppay" && ["pending", "processing"].includes(order.status) &&
    ["unpaid", "failed"].includes(order.paymentStatus);
}
