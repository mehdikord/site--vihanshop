"use server";

import { adminAction, fail, invalidate, ok, validate } from "@/lib/server/action";
import { db } from "@/lib/server/db";
import { settingSchemas, type SettingGroup } from "@/lib/settings";
import type { Prisma } from "@/generated/prisma/client";

const labels: Record<SettingGroup, string> = {
  general: "اطلاعات فروشگاه",
  contact: "اطلاعات تماس",
  social: "شبکه‌های اجتماعی",
  shop: "تنظیمات فروش",
};

export async function saveSettingsAction(group: SettingGroup, input: unknown) {
  return adminAction(async () => {
    if (!Object.hasOwn(settingSchemas, group)) return fail("گروه تنظیمات نامعتبر است");
    const v = validate(settingSchemas[group], input);
    if ("error" in v) return v.error;
    const value = v.data as Prisma.InputJsonValue;
    await db.setting.upsert({ where: { key: group }, create: { key: group, value }, update: { value } });
    invalidate("settings");
    return ok(`${labels[group]} ذخیره شد`);
  });
}
