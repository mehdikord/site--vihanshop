"use server";

import { z } from "zod";
import type { ActionResult } from "@/lib/action-result";
import { CONTACT_TOPICS } from "@/lib/contact";
import { db } from "@/lib/server/db";
import { rateLimit, requestMeta } from "@/lib/server/security";
import { zMobile } from "@/lib/validation";

const schema = z.object({
  name: z.string().trim().min(2, "نام خود را وارد کنید").max(100, "نام طولانی است"),
  phone: zMobile,
  topic: z.enum(CONTACT_TOPICS, { error: "موضوع پیام را انتخاب کنید" }),
  message: z.string().trim().min(10, "پیام خود را کمی کامل‌تر بنویسید").max(3000, "پیام حداکثر ۳۰۰۰ کاراکتر است"),
  // honeypot
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.input<typeof schema>;

export async function sendContactMessageAction(input: ContactInput): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "_")] ??= issue.message;
    if (errors.website) return { ok: true, message: "پیام شما دریافت شد" };
    return { ok: false, message: "لطفاً خطاهای فرم را برطرف کنید", errors };
  }

  const { ip, userAgent } = await requestMeta();
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60_000).ok) {
    return { ok: false, message: "تعداد پیام‌های ارسالی شما زیاد است؛ کمی بعد دوباره تلاش کنید." };
  }

  const { name, phone, topic, message } = parsed.data;
  await db.contactMessage.create({ data: { name, phone, topic, message, ipAddress: ip, userAgent } });
  return { ok: true, message: "پیام شما دریافت شد؛ به‌زودی با شما تماس می‌گیریم." };
}
