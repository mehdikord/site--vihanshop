import "server-only";
import { refresh, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { TAGS } from "@/lib/cache-tags";
import { requireAdmin, type CurrentAdmin } from "./auth";
import { UserError } from "./errors";

export type { ActionResult };

export function ok<T>(message?: string, data?: T): ActionResult<T> {
  return { ok: true, message, data };
}

export function fail(message: string, errors?: Record<string, string>): ActionResult<never> {
  return { ok: false, message, errors };
}

/** First error message per field ("images.0" style paths are flattened with dots). */
export function zodErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function validate<S extends z.ZodType>(schema: S, input: unknown): { data: z.output<S> } | { error: ActionResult<never> } {
  const parsed = schema.safeParse(input);
  if (parsed.success) return { data: parsed.data };
  return { error: fail("لطفاً خطاهای فرم را برطرف کنید", zodErrors(parsed.error)) };
}

const uniqueMessages: Record<string, string> = {
  slug: "این نامک قبلاً استفاده شده است",
  phone: "این شماره موبایل قبلاً ثبت شده است",
  sku: "این کد کالا (SKU) قبلاً استفاده شده است",
  name: "این نام قبلاً ثبت شده است",
  code: "این کد قبلاً استفاده شده است",
  path: "فایلی با این نام در این پوشه وجود دارد",
};

/** The violated unique index/columns, from either the classic engine or a driver adapter error. */
function uniqueTarget(meta: Record<string, unknown> | undefined): string {
  if (!meta) return "";
  if (meta.target) return String(meta.target);
  const constraint = (meta.driverAdapterError as { cause?: { constraint?: { index?: string; fields?: string[] } } } | undefined)?.cause?.constraint;
  return constraint?.fields?.join(",") ?? constraint?.index ?? "";
}

/** Maps known database errors to friendly messages. */
function mapError(error: unknown): ActionResult<never> {
  if (error instanceof UserError) return fail(error.message);
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = uniqueTarget(error.meta);
      // index names look like "admins_phone_key": match the column part only
      const field = Object.keys(uniqueMessages).find((f) => target === f || target.includes(`_${f}_`) || target.endsWith(`_${f}`) || target.split(",").includes(f));
      return fail(field ? uniqueMessages[field] : "این مقدار تکراری است", field ? { [field]: uniqueMessages[field] } : undefined);
    }
    if (error.code === "P2003") return fail("این مورد در بخش‌های دیگر استفاده شده و قابل حذف نیست");
    if (error.code === "P2025") return fail("مورد موردنظر پیدا نشد؛ ممکن است حذف شده باشد");
  }
  console.error("[admin action]", error);
  return fail("خطای غیرمنتظره‌ای رخ داد. دوباره تلاش کنید");
}

/**
 * Wraps an admin Server Action: verifies the session first, then runs the handler
 * and converts thrown database errors into a friendly ActionResult.
 */
export async function adminAction<T>(handler: (admin: CurrentAdmin) => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  const admin = await requireAdmin();
  try {
    const result = await handler(admin);
    // re-render the admin page that triggered the action with fresh data
    if (result.ok) refresh();
    return result;
  } catch (error) {
    unstable_rethrow(error);
    return mapError(error);
  }
}

/** Expires storefront caches so visitors see the change on their next request. */
export function invalidate(...tags: (keyof typeof TAGS)[]) {
  for (const tag of new Set(tags)) updateTag(TAGS[tag]);
}

export function toBigInt(id: number | string | bigint): bigint {
  return BigInt(id);
}
