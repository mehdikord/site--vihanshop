import "server-only";
import { db } from "./db";
import { UserError } from "./errors";
import { hashToken, rateLimit, safeEqual } from "./security";
import { generateOtp, smsDriver } from "./sms";

/** How long a code stays valid. */
export const OTP_TTL_SECONDS = 180;
/** Minimum wait before another code can be requested for the same number. */
export const OTP_RESEND_SECONDS = 120;
/** Wrong guesses allowed per code before a new one must be requested. */
const MAX_ATTEMPTS = 5;

const HOUR = 60 * 60_000;

const codeHash = (phone: string, code: string) => hashToken(`otp:${phone}:${code}`);

export type IssueResult = { ok: true; resendIn: number; expiresIn: number } | { ok: false; message: string; retryAfter?: number };

/** Creates (and sends) a new login code for `phone`; older unused codes stop working. */
export async function issueOtp(phone: string, ip: string): Promise<IssueResult> {
  const last = await db.otpCode.findFirst({ where: { phone, consumedAt: null }, orderBy: { id: "desc" }, select: { createdAt: true } });
  if (last) {
    const wait = OTP_RESEND_SECONDS - Math.floor((Date.now() - last.createdAt.getTime()) / 1000);
    if (wait > 0) return { ok: true, resendIn: wait, expiresIn: Math.max(wait, 0) + (OTP_TTL_SECONDS - OTP_RESEND_SECONDS) };
  }

  // flood control: per number (also backed by the table, so restarts do not reset it) and per IP
  const sentLastHour = await db.otpCode.count({ where: { phone, createdAt: { gt: new Date(Date.now() - HOUR) } } });
  const perIp = rateLimit(`otp:ip:${ip}`, 15, HOUR);
  if (sentLastHour >= 6 || !perIp.ok) {
    return { ok: false, message: "تعداد درخواست کد برای این شماره زیاد است؛ لطفاً کمی بعد دوباره تلاش کنید.", retryAfter: perIp.retryAfter };
  }

  const code = generateOtp();
  await db.otpCode.updateMany({ where: { phone, consumedAt: null }, data: { consumedAt: new Date() } });
  const row = await db.otpCode.create({
    data: { phone, codeHash: codeHash(phone, code), expiresAt: new Date(Date.now() + OTP_TTL_SECONDS * 1000), ipAddress: ip },
  });

  try {
    await smsDriver().sendOtp(phone, code);
  } catch (error) {
    await db.otpCode.delete({ where: { id: row.id } }).catch(() => {});
    if (error instanceof UserError) return { ok: false, message: error.message };
    console.error("[otp] send failed", error);
    return { ok: false, message: "ارسال پیامک با خطا مواجه شد؛ دوباره تلاش کنید." };
  }

  // housekeeping
  void db.otpCode.deleteMany({ where: { expiresAt: { lt: new Date(Date.now() - 24 * HOUR) } } }).catch(() => {});

  return { ok: true, resendIn: OTP_RESEND_SECONDS, expiresIn: OTP_TTL_SECONDS };
}

export type VerifyResult = { ok: true } | { ok: false; message: string; expired?: boolean };

/** Checks a code; a correct code can be used once. */
export async function verifyOtp(phone: string, code: string): Promise<VerifyResult> {
  const otp = await db.otpCode.findFirst({ where: { phone, consumedAt: null }, orderBy: { id: "desc" } });
  if (!otp || otp.expiresAt.getTime() <= Date.now()) {
    return { ok: false, expired: true, message: "کد تایید منقضی شده است؛ لطفاً کد جدید دریافت کنید." };
  }
  if (otp.attempts >= MAX_ATTEMPTS) {
    return { ok: false, expired: true, message: "تعداد تلاش‌های نادرست زیاد بود؛ لطفاً کد جدید دریافت کنید." };
  }

  if (!safeEqual(otp.codeHash, codeHash(phone, code))) {
    await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    const left = MAX_ATTEMPTS - otp.attempts - 1;
    return left > 0
      ? { ok: false, message: `کد وارد شده صحیح نیست (${left.toLocaleString("fa-IR")} تلاش باقی مانده)` }
      : { ok: false, expired: true, message: "کد وارد شده صحیح نیست؛ لطفاً کد جدید دریافت کنید." };
  }

  // consume atomically so the same code cannot open two sessions
  const used = await db.otpCode.updateMany({ where: { id: otp.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (used.count !== 1) return { ok: false, expired: true, message: "این کد قبلاً استفاده شده است؛ لطفاً کد جدید دریافت کنید." };
  return { ok: true };
}
