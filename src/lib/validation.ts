import { z } from "zod";
import { toEn } from "./format";
import { SLUG_RE } from "./slug";

/** Reusable zod building blocks (Persian messages), shared by client and server. */

/** Trims and converts Persian/Arabic digits to latin. */
const normalized = z.string().transform((v) => toEn(v).trim());

export const zText = (max: number, label = "این فیلد") =>
  z
    .string({ error: `${label} الزامی است` })
    .trim()
    .max(max, `${label} حداکثر ${max} کاراکتر است`);

export const zRequired = (max: number, label = "این فیلد") => zText(max, label).min(1, `${label} الزامی است`);

export const zOptionalText = (max: number, label = "این فیلد") =>
  zText(max, label)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const zMobile = normalized.pipe(z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)"));

export const zSlug = z
  .string()
  .trim()
  .toLowerCase()
  .max(200, "نامک حداکثر ۲۰۰ کاراکتر است")
  .regex(SLUG_RE, "نامک فقط می‌تواند شامل حروف، اعداد و خط تیره باشد");

export const zInt = (min: number, max: number, label = "مقدار") =>
  z.coerce
    .number({ error: `${label} باید عدد باشد` })
    .int(`${label} باید عدد صحیح باشد`)
    .min(min, `${label} نباید کمتر از ${min} باشد`)
    .max(max, `${label} نباید بیشتر از ${max} باشد`);

/** id of a related row (positive integer) or null */
export const zId = z.coerce.number().int().positive();
export const zOptionalId = z
  .union([z.coerce.number().int().positive(), z.literal(""), z.null()])
  .optional()
  .transform((v) => (typeof v === "number" ? v : null));

export const zBool = z.union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("false"), z.literal("")]).transform((v) => v === true || v === "on" || v === "true");

export const zPassword = z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد").max(72, "رمز عبور حداکثر ۷۲ کاراکتر است");
