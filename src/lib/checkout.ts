import { z } from "zod";
import { toEn } from "./format";
import { PAYMENT_METHODS } from "./order-meta";

/**
 * Checkout rules shared by the browser form and the order Server Action.
 * The delivery address is one of the customer's saved addresses (by id); the server
 * reads it again from the database and copies it onto the order.
 */

const digits = z.string().transform((v) => toEn(v).replace(/\s|-/g, ""));

export const checkoutInfoSchema = z.object({
  firstName: z.string().trim().min(2, "نام گیرنده را وارد کنید").max(60, "نام طولانی است"),
  lastName: z.string().trim().min(2, "نام خانوادگی گیرنده را وارد کنید").max(60, "نام خانوادگی طولانی است"),
  phone: digits.pipe(z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)")),
  addressId: z.coerce.number({ error: "نشانی تحویل را انتخاب کنید" }).int().positive("نشانی تحویل را انتخاب کنید"),
  note: z.string().trim().max(500, "توضیحات حداکثر ۵۰۰ کاراکتر است").default(""),
  shipping: z.string().trim().min(1, "روش ارسال را انتخاب کنید").max(40),
});

export type CheckoutInfoInput = z.input<typeof checkoutInfoSchema>;

export const placeOrderSchema = z.object({
  info: checkoutInfoSchema,
  paymentMethod: z.enum(PAYMENT_METHODS),
  expectedTotal: z.number().int().positive(),
  items: z
    .array(z.object({ id: z.number().int().positive(), qty: z.number().int().min(1).max(100) }))
    .min(1, "سبد خرید خالی است")
    .max(50, "تعداد اقلام سبد بیش از حد مجاز است"),
});

/** What the browser sends (loosely typed on purpose — the schema above decides what is valid). */
export type PlaceOrderInput = {
  info: { firstName: string; lastName: string; phone: string; addressId: number; note: string; shipping: string };
  paymentMethod: string;
  expectedTotal: number;
  items: { id: number; qty: number }[];
};

/** First error message per top-level field. */
export function fieldErrors(error: z.ZodError, depth = 0): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[depth] ?? "_");
    out[key] ??= issue.message;
  }
  return out;
}
