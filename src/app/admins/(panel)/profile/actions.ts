"use server";

import { z } from "zod";
import { adminAction, fail, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { rateLimit } from "@/lib/server/security";
import { zPassword, zRequired } from "@/lib/validation";

export async function updateProfileAction(input: { name: string }) {
  return adminAction(async (me) => {
    const v = validate(z.object({ name: zRequired(100, "نام") }), input);
    if ("error" in v) return v.error;
    await db.admin.update({ where: { id: BigInt(me.id) }, data: { name: v.data.name } });
    return ok("نام شما به‌روز شد");
  });
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "رمز فعلی را وارد کنید").max(200),
    next: zPassword,
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "تکرار رمز با رمز جدید یکسان نیست" })
  .refine((v) => v.next !== v.current, { path: ["next"], message: "رمز جدید باید با رمز فعلی متفاوت باشد" });

export async function changePasswordAction(input: z.input<typeof passwordSchema>) {
  return adminAction(async (me) => {
    const v = validate(passwordSchema, input);
    if ("error" in v) return v.error;
    if (!rateLimit(`admin-password:${me.id}`, 5, 15 * 60 * 1000).ok) return fail("تلاش‌های زیادی انجام شده؛ چند دقیقه دیگر دوباره امتحان کنید");

    const admin = await db.admin.findUnique({ where: { id: BigInt(me.id) }, select: { password: true } });
    if (!admin || !(await verifyPassword(v.data.current, admin.password))) return fail("رمز فعلی اشتباه است", { current: "رمز فعلی اشتباه است" });

    const password = await hashPassword(v.data.next);
    await db.$transaction([
      db.admin.update({ where: { id: BigInt(me.id) }, data: { password } }),
      // every other device has to sign in again with the new password
      db.adminSession.deleteMany({ where: { adminId: BigInt(me.id), id: { not: BigInt(me.sessionId) } } }),
    ]);
    return ok("رمز عبور تغییر کرد و دستگاه‌های دیگر خارج شدند");
  });
}

export async function revokeSessionAction(id: number) {
  return adminAction(async (me) => {
    if (id === me.sessionId) return fail("برای خروج از این دستگاه از دکمه‌ی «خروج» استفاده کنید");
    await db.adminSession.deleteMany({ where: { id: BigInt(id), adminId: BigInt(me.id) } });
    return ok("نشست بسته شد");
  });
}

export async function revokeOtherSessionsAction() {
  return adminAction(async (me) => {
    const { count } = await db.adminSession.deleteMany({ where: { adminId: BigInt(me.id), id: { not: BigInt(me.sessionId) } } });
    return ok(count ? `${count.toLocaleString("fa-IR")} نشست دیگر بسته شد` : "نشست دیگری وجود نداشت");
  });
}
