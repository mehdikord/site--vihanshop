import "server-only";
import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { UserError } from "./errors";
import { getCurrentUser, type CurrentUser } from "./user-auth";

const SIGNED_OUT: ActionResult<never> = { ok: false, message: "نشست شما به پایان رسیده است؛ لطفاً دوباره وارد شوید.", errors: { auth: "1" } };

/**
 * Wraps a customer Server Action: checks the session first, then runs the handler and
 * turns thrown errors into a friendly ActionResult. On success the current page re-renders.
 */
export async function userAction<T>(handler: (user: CurrentUser) => Promise<ActionResult<T>>, options: { refresh?: boolean } = {}): Promise<ActionResult<T>> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  try {
    const result = await handler(user);
    if (result.ok && options.refresh !== false) refresh();
    return result;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UserError) return { ok: false, message: error.message };
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return { ok: false, message: "این مقدار قبلاً توسط حساب دیگری ثبت شده است" };
      if (error.code === "P2025") return { ok: false, message: "مورد موردنظر پیدا نشد؛ صفحه را تازه کنید" };
    }
    console.error("[user action]", error);
    return { ok: false, message: "خطای غیرمنتظره‌ای رخ داد؛ دوباره تلاش کنید." };
  }
}
