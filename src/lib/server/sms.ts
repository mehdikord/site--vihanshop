import "server-only";
import { randomInt } from "node:crypto";
import { env, isProduction } from "./env";
import { UserError } from "./errors";

/**
 * SMS gateway for one-time login codes.
 *
 * The driver is chosen with `SMS_DRIVER`:
 *   - `fake` (default): no SMS is sent and the code is always `SMS_FAKE_CODE` (123456).
 *   - `kavenegar`: real SMS through Kavenegar's verify/lookup API (to be connected).
 */
type SmsDriver = {
  name: "fake" | "kavenegar";
  /** when set, every code is this value (used while no real SMS is sent) */
  fixedCode?: string;
  sendOtp: (phone: string, code: string) => Promise<void>;
};

const fakeDriver: SmsDriver = {
  name: "fake",
  fixedCode: env.SMS_FAKE_CODE,
  async sendOtp(phone, code) {
    if (!isProduction) console.info(`[sms:fake] login code for ${phone}: ${code}`);
    // anyone who knows the fixed code can sign in to any number: make that visible in production logs
    else console.warn("[sms:fake] SMS_DRIVER=fake in production: every login code is SMS_FAKE_CODE");
  },
};

const kavenegarDriver: SmsDriver = {
  name: "kavenegar",
  async sendOtp() {
    // TODO(kavenegar): call the verify/lookup API with KAVENEGAR_API_KEY + KAVENEGAR_OTP_TEMPLATE.
    if (!env.KAVENEGAR_API_KEY || !env.KAVENEGAR_OTP_TEMPLATE) {
      console.error("[sms:kavenegar] KAVENEGAR_API_KEY / KAVENEGAR_OTP_TEMPLATE are not set");
    } else {
      console.error("[sms:kavenegar] driver is not implemented yet");
    }
    throw new UserError("ارسال پیامک در حال حاضر ممکن نیست؛ کمی بعد دوباره تلاش کنید");
  },
};

export function smsDriver(): SmsDriver {
  return env.SMS_DRIVER === "kavenegar" ? kavenegarDriver : fakeDriver;
}

export const OTP_LENGTH = 6;

/** A new login code: random 6 digits, or the fixed code of the fake driver. */
export function generateOtp(): string {
  const fixed = smsDriver().fixedCode;
  if (fixed) return fixed;
  return String(randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, "0");
}

/** The code to show on the login page while SMS is disabled (never set with a real driver). */
export function devOtpHint(): string | undefined {
  return smsDriver().fixedCode;
}
