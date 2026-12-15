import { defaultSettings, type SettingGroup } from "../../src/lib/settings";
import { db, log } from "./context";

/** Settings and shipping methods the shop cannot run without (idempotent). */
export async function baseSeeder() {
  for (const group of Object.keys(defaultSettings) as SettingGroup[]) {
    const existing = await db.setting.findUnique({ where: { key: group } });
    if (!existing) await db.setting.create({ data: { key: group, value: defaultSettings[group] } });
  }
  log("SettingsSeeder", `${Object.keys(defaultSettings).length} setting groups ready`);

  const methods = [
    { code: "post", title: "پست پیشتاز", description: "ارسال به سراسر ایران", price: 65_000, eta: "۳ تا ۵ روز کاری" },
    { code: "tipax", title: "تیپاکس", description: "ارسال سریع به مراکز استان‌ها", price: 95_000, eta: "۱ تا ۳ روز کاری" },
    { code: "courier", title: "پیک ویهان (ویژه گرگان)", description: "تحویل در همان روز", price: 40_000, eta: "امروز تا ۴ ساعت" },
  ];
  for (const [i, m] of methods.entries()) {
    await db.shippingMethod.upsert({ where: { code: m.code }, update: {}, create: { ...m, sortOrder: i } });
  }
  log("ShippingSeeder", `${methods.length} shipping methods ready`);
}
