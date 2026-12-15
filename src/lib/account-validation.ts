import { z } from "zod";
import { toEn } from "./format";
import { isValidJalali } from "./jalali";
import { zMobile } from "./validation";

/** Customer account rules, shared by the browser forms and the Server Actions. */

const digits = z.string().transform((v) => toEn(v).replace(/[\s-]/g, ""));

const personName = (label: string) =>
  z
    .string({ error: `${label} را وارد کنید` })
    .trim()
    .min(2, `${label} را وارد کنید`)
    .max(60, `${label} حداکثر ۶۰ کاراکتر است`)
    .regex(/^[\p{L}‌\s'.-]+$/u, `${label} فقط می‌تواند شامل حروف باشد`);

/** Iranian national code (کد ملی) with its check digit. */
export function isValidNationalCode(code: string): boolean {
  if (!/^\d{10}$/.test(code) || /^(\d)\1{9}$/.test(code)) return false;
  const check = Number(code[9]);
  const sum = code
    .slice(0, 9)
    .split("")
    .reduce((s, d, i) => s + Number(d) * (10 - i), 0);
  const r = sum % 11;
  return r < 2 ? check === r : check === 11 - r;
}

export const phoneSchema = z.object({ phone: zMobile });

export const otpSchema = z.object({
  phone: zMobile,
  code: digits.pipe(z.string().regex(/^\d{6}$/, "کد تایید ۶ رقمی را کامل وارد کنید")),
});

export const nameSchema = z.object({
  firstName: personName("نام"),
  lastName: personName("نام خانوادگی"),
});

export const profileSchema = nameSchema.extend({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(150, "ایمیل حداکثر ۱۵۰ کاراکتر است")
    .pipe(z.union([z.literal(""), z.email("ایمیل معتبر نیست")]))
    .transform((v) => v || null),
  nationalCode: digits
    .pipe(z.union([z.literal(""), z.string().refine(isValidNationalCode, "کد ملی معتبر نیست")]))
    .transform((v) => v || null),
  birth: z
    .object({ jy: z.coerce.number().int(), jm: z.coerce.number().int(), jd: z.coerce.number().int() })
    .nullable()
    .refine((b) => !b || isValidJalali(b.jy, b.jm, b.jd), "تاریخ تولد معتبر نیست"),
});

export type ProfileInput = z.input<typeof profileSchema>;

export const addressSchema = z.object({
  provinceId: z.coerce.number({ error: "استان را انتخاب کنید" }).int().positive("استان را انتخاب کنید"),
  cityId: z.coerce.number({ error: "شهر را انتخاب کنید" }).int().positive("شهر را انتخاب کنید"),
  address: z.string().trim().min(10, "نشانی کامل را وارد کنید (حداقل ۱۰ کاراکتر)").max(500, "نشانی حداکثر ۵۰۰ کاراکتر است"),
  postalCode: digits.pipe(z.string().regex(/^\d{10}$/, "کد پستی باید ۱۰ رقم باشد")),
  isDefault: z.boolean().default(false),
});

export type AddressInput = z.input<typeof addressSchema>;

/** First error message per top-level field. */
export function firstErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "_")] ??= issue.message;
  return out;
}
