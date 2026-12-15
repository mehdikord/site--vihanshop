"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { fullNameOf, safeNext, type SessionUser } from "@/lib/account";
import { firstErrors, nameSchema, otpSchema, phoneSchema } from "@/lib/account-validation";
import { getWishlistIds } from "@/lib/server/account";
import { db } from "@/lib/server/db";
import { issueOtp, verifyOtp } from "@/lib/server/otp";
import { rateLimit, requestMeta } from "@/lib/server/security";
import { devOtpHint } from "@/lib/server/sms";
import { createUserSession, destroyCurrentUserSession, getCurrentUser, purgeExpiredUserSessions, toSessionUser } from "@/lib/server/user-auth";

export type OtpRequested = { resendIn: number; expiresIn: number; registered: boolean; hint?: string };

/** Step 1: sends a one-time code to the mobile number (sign-in and sign-up are the same flow). */
export async function requestOtpAction(input: { phone: string }): Promise<ActionResult<OtpRequested>> {
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "شماره موبایل معتبر نیست" };
  const { phone } = parsed.data;
  const { ip } = await requestMeta();

  const user = await db.user.findUnique({ where: { phone }, select: { firstName: true, isActive: true } });
  if (user && !user.isActive) return { ok: false, message: "این حساب کاربری غیرفعال شده است؛ لطفاً با پشتیبانی تماس بگیرید." };

  const issued = await issueOtp(phone, ip);
  if (!issued.ok) return { ok: false, message: issued.message };

  return {
    ok: true,
    data: { resendIn: issued.resendIn, expiresIn: issued.expiresIn, registered: !!user?.firstName, hint: devOtpHint() },
  };
}

export type VerifiedLogin = { user: SessionUser; needsName: boolean; redirectTo: string; isNew: boolean };

const verifyInput = otpSchema.extend({
  /** product ids the visitor liked before signing in (merged into the account) */
  wishlist: z.array(z.number().int().positive()).max(200).default([]),
  next: z.string().max(300).optional(),
});

/** Step 2: checks the code, creates the account on first sign-in and opens a session. */
export async function verifyOtpAction(input: z.input<typeof verifyInput>): Promise<ActionResult<VerifiedLogin>> {
  const parsed = verifyInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "اطلاعات ارسالی معتبر نیست" };
  const { phone, code, wishlist, next } = parsed.data;

  const meta = await requestMeta();
  if (!rateLimit(`otp-verify:ip:${meta.ip}`, 40, 15 * 60_000).ok) {
    return { ok: false, message: "تعداد تلاش‌ها زیاد است؛ چند دقیقه دیگر دوباره تلاش کنید." };
  }

  const checked = await verifyOtp(phone, code);
  if (!checked.ok) return { ok: false, message: checked.message, errors: checked.expired ? { expired: "1" } : undefined };

  const now = new Date();
  const existing = await db.user.findUnique({ where: { phone } });
  if (existing && !existing.isActive) return { ok: false, message: "این حساب کاربری غیرفعال شده است؛ لطفاً با پشتیبانی تماس بگیرید." };

  const user = existing
    ? await db.user.update({ where: { id: existing.id }, data: { lastLoginAt: now, lastLoginIp: meta.ip, phoneVerifiedAt: existing.phoneVerifiedAt ?? now } })
    : await db.user.create({ data: { phone, phoneVerifiedAt: now, lastLoginAt: now, lastLoginIp: meta.ip } });

  await createUserSession(user.id, meta);

  // the number is now verified: earlier guest orders placed with it belong to this account
  await db.order.updateMany({ where: { userId: null, phone }, data: { userId: user.id } });

  // keep the products the visitor liked before signing in
  if (wishlist.length) {
    const products = await db.product.findMany({ where: { id: { in: wishlist.map(BigInt) } }, select: { id: true } });
    if (products.length) {
      await db.wishlist.createMany({ data: products.map((p) => ({ userId: user.id, productId: p.id })), skipDuplicates: true });
    }
  }

  void purgeExpiredUserSessions().catch(() => {});

  return {
    ok: true,
    data: {
      user: { id: Number(user.id), firstName: user.firstName ?? "", lastName: user.lastName ?? "", phone: user.phone, fullName: fullNameOf(user) },
      needsName: !user.firstName || !user.lastName,
      redirectTo: safeNext(next),
      isNew: !existing,
    },
  };
}

/** Step 3 (first sign-in only): first and last name. */
export async function completeNameAction(input: z.input<typeof nameSchema>): Promise<ActionResult<SessionUser>> {
  const current = await getCurrentUser();
  if (!current) return { ok: false, message: "نشست شما به پایان رسیده است؛ دوباره وارد شوید." };
  const parsed = nameSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "لطفاً نام و نام خانوادگی را بررسی کنید", errors: firstErrors(parsed.error) };

  const user = await db.user.update({ where: { id: BigInt(current.id) }, data: parsed.data });
  return { ok: true, data: { id: Number(user.id), firstName: user.firstName ?? "", lastName: user.lastName ?? "", phone: user.phone, fullName: fullNameOf(user) } };
}

export async function logoutAction(): Promise<ActionResult> {
  await destroyCurrentUserSession();
  return { ok: true, message: "از حساب کاربری خارج شدید" };
}

/**
 * Called once per visit by the storefront: who is signed in (if anyone) and their
 * wishlist. Keeps pages static while the header and hearts reflect the account.
 */
export async function getSessionAction(): Promise<{ user: SessionUser | null; wishlist: number[] }> {
  const current = await getCurrentUser();
  if (!current) return { user: null, wishlist: [] };
  return { user: toSessionUser(current), wishlist: await getWishlistIds(current.id) };
}
