"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminSession, destroyCurrentSession, purgeExpiredSessions } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { DUMMY_HASH, verifyPassword } from "@/lib/server/password";
import { isRateLimited, rateLimit, requestMeta, resetRateLimit } from "@/lib/server/security";
import { toEn, toFa } from "@/lib/format";

export type LoginState = { error?: string; phone?: string } | null;

const schema = z.object({
  phone: z.string().transform((v) => toEn(v).trim()),
  password: z.string().max(200),
  remember: z.string().optional(),
  next: z.string().max(500).optional(),
});

const WINDOW = 15 * 60 * 1000;
const PER_PHONE = 5;
const PER_IP = 25;

/** Only same-app admin paths are accepted as a post-login destination (no open redirect). */
function safeNext(next: string | undefined): string {
  if (!next || !next.startsWith("/admins") || next.startsWith("//") || next.includes("\\") || next.startsWith("/admins/login")) return "/admins";
  return next;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "اطلاعات ارسالی معتبر نیست" };
  const { phone, password, remember, next } = parsed.data;

  if (!/^09\d{9}$/.test(phone)) return { error: "شماره موبایل معتبر نیست", phone };
  if (!password) return { error: "رمز عبور را وارد کنید", phone };

  const { ip, userAgent } = await requestMeta();
  const phoneKey = `admin-login:phone:${phone}`;
  const ipKey = `admin-login:ip:${ip}`;

  const blocked = [isRateLimited(phoneKey, PER_PHONE), isRateLimited(ipKey, PER_IP)].find((r) => !r.ok);
  if (blocked) {
    return { error: `تعداد تلاش‌های ناموفق زیاد است. ${toFa(Math.ceil(blocked.retryAfter / 60))} دقیقه دیگر دوباره تلاش کنید.`, phone };
  }

  const admin = await db.admin.findUnique({ where: { phone }, select: { id: true, password: true, isActive: true } });
  // always run bcrypt so the response time does not reveal whether the account exists
  const valid = await verifyPassword(password, admin?.password ?? DUMMY_HASH);

  if (!admin || !valid || !admin.isActive) {
    rateLimit(phoneKey, PER_PHONE, WINDOW);
    rateLimit(ipKey, PER_IP, WINDOW);
    return { error: "شماره موبایل یا رمز عبور اشتباه است", phone };
  }

  resetRateLimit(phoneKey);
  await createAdminSession(admin.id, remember === "on", { ip, userAgent });
  await db.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date(), lastLoginIp: ip } });
  void purgeExpiredSessions().catch(() => {});

  redirect(safeNext(next));
}

export async function logoutAction() {
  await destroyCurrentSession();
  redirect("/admins/login");
}
