import "server-only";
import { z } from "zod";

/**
 * Validated server environment. Importing this module fails fast (with a clear message)
 * when a required variable is missing, instead of failing deep inside a request.
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  APP_SECRET: z.string().min(32, "APP_SECRET must be at least 32 characters"),

  DATABASE_URL: z.string().url().optional(),
  DB_HOST: z.string().min(1).default("127.0.0.1"),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_DATABASE: z.string().min(1),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().default(""),
  DB_CONNECTION_LIMIT: z.coerce.number().int().positive().default(10),

  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),

  /**
   * SMS provider for login codes.
   *   fake       -> nothing is sent; the code is always SMS_FAKE_CODE (development / until Kavenegar is connected)
   *   kavenegar  -> real SMS through Kavenegar (needs KAVENEGAR_API_KEY and KAVENEGAR_OTP_TEMPLATE)
   */
  SMS_DRIVER: z.enum(["fake", "kavenegar"]).default("fake"),
  SMS_FAKE_CODE: z.string().regex(/^\d{6}$/, "SMS_FAKE_CODE must be 6 digits").default("123456"),
  KAVENEGAR_API_KEY: z.string().optional(),
  KAVENEGAR_OTP_TEMPLATE: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === "production";
