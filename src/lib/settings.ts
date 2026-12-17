import { z } from "zod";
import { toFa } from "./format";

/**
 * Site settings are stored in the `settings` table as one JSON row per group.
 * Every group has a zod schema (validation in the admin panel) and defaults.
 */

const text = (max: number) => z.string().trim().max(max, `حداکثر ${toFa(max)} کاراکتر`);
/** integer setting with Persian range messages */
const int = (min: number, max: number) =>
  z.coerce
    .number({ error: "یک عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(min, `حداقل ${toFa(min)}`)
    .max(max, `حداکثر ${toFa(max.toLocaleString("en-US"))}`);

const optionalPhone = z
  .string()
  .trim()
  .regex(/^(0\d{10})?$/, "شماره تلفن باید ۱۱ رقم و با ۰ شروع شود");

export const settingSchemas = {
  general: z.object({
    name: text(60).min(2, "نام فروشگاه را وارد کنید"),
    slogan: text(160),
    description: text(300),
    announcement: text(160),
  }),
  contact: z.object({
    phone: optionalPhone,
    mobile: optionalPhone,
    email: z.union([z.literal(""), z.email("ایمیل معتبر نیست")]),
    city: text(60),
    address: text(255),
    lat: z.coerce.number({ error: "عرض جغرافیایی معتبر نیست" }).min(-90, "عرض جغرافیایی معتبر نیست").max(90, "عرض جغرافیایی معتبر نیست"),
    lng: z.coerce.number({ error: "طول جغرافیایی معتبر نیست" }).min(-180, "طول جغرافیایی معتبر نیست").max(180, "طول جغرافیایی معتبر نیست"),
    hours: z.array(z.object({ days: text(60).min(1, "روز را وارد کنید"), time: text(60).min(1, "ساعت را وارد کنید") })).max(7, "حداکثر ۷ ردیف"),
  }),
  social: z.object({
    instagram: text(60).regex(/^[A-Za-z0-9._]*$/, "فقط نام کاربری (بدون @) وارد کنید"),
    telegram: text(60).regex(/^[A-Za-z0-9_]*$/, "فقط نام کاربری (بدون @) وارد کنید"),
    whatsapp: z.string().trim().regex(/^(09\d{9})?$/, "شماره موبایل واتساپ را با ۰۹ وارد کنید")
      .refine((value) => value !== "09110000000", "شماره نمونه را با شماره واقعی فروشگاه جایگزین کنید"),
  }),
  shop: z.object({
    freeShippingThreshold: int(0, 1_000_000_000),
    lowStockThreshold: int(0, 1000),
    maxQtyPerItem: int(1, 50),
    pricingPolicy: z.enum(["standard", "cashDiscount", "installmentFee"]),
    cashDiscountPercent: int(1, 99),
    installmentFeePercent: int(1, 100),
  }),
} as const;

export type SettingGroup = keyof typeof settingSchemas;
export type Settings = { [K in SettingGroup]: z.infer<(typeof settingSchemas)[K]> };

export const defaultSettings: Settings = {
  general: {
    name: "ویهان شاپ",
    slogan: "خانه و آشپزخانه‌ای زیبا با محصولات ما",
    description:
      "ویهان شاپ؛ فروشگاه آنلاین اکسسوری منزل، لوازم آشپزخانه، ماگ، تراول ماگ، ظروف سرامیکی و چوبی. ارسال به سراسر ایران با ضمانت سلامت کالا.",
    announcement: "ارسال به سراسر ایران با ضمانت سلامت کالا",
  },
  contact: {
    phone: "01732000000",
    mobile: "09381228176",
    email: "info@vihanshop.com",
    city: "گرگان",
    address: "گرگان، خیابان ۵ آذر، مجتمع هیرکان",
    lat: 36.8356,
    lng: 54.4313,
    hours: [
      { days: "شنبه تا پنجشنبه", time: "۱۰ صبح تا ۱۰ شب" },
      { days: "جمعه‌ها", time: "۵ عصر تا ۱۰ شب" },
    ],
  },
  social: { instagram: "Vihanshopcom", telegram: "vihanshopcom", whatsapp: "" },
  shop: {
    freeShippingThreshold: 1_500_000, lowStockThreshold: 3, maxQtyPerItem: 10,
    pricingPolicy: "standard", cashDiscountPercent: 10, installmentFeePercent: 15,
  },
};

/** Merges a stored JSON value with defaults, dropping anything invalid. */
export function readGroup<K extends SettingGroup>(group: K, value: unknown): Settings[K] {
  const merged = { ...defaultSettings[group], ...(value && typeof value === "object" ? value : {}) };
  // Older installations stored a dummy WhatsApp number in the seed data.
  if (group === "social" && "whatsapp" in merged && merged.whatsapp === "09110000000") merged.whatsapp = "";
  const parsed = settingSchemas[group].safeParse(merged);
  return (parsed.success ? parsed.data : defaultSettings[group]) as Settings[K];
}

/* ------------------------------------------------------------------ */
/* Presentation model used by the storefront                          */
/* ------------------------------------------------------------------ */

function phoneDisplay(raw: string): string {
  if (!raw) return "";
  // 01732000000 -> ۰۱۷ - ۳۲۰۰ ۰۰۰۰ ، 09110000000 -> ۰۹۱۱ ۰۰۰ ۰۰۰۰
  const d = raw.startsWith("09") ? `${raw.slice(0, 4)} ${raw.slice(4, 7)} ${raw.slice(7)}` : `${raw.slice(0, 3)} - ${raw.slice(3, 7)} ${raw.slice(7)}`;
  return toFa(d);
}

const intl = (raw: string) => (raw ? `+98${raw.slice(1)}` : "");

export type SiteInfo = ReturnType<typeof toSiteInfo>;

export function toSiteInfo(s: Settings) {
  return {
    name: s.general.name,
    slogan: s.general.slogan,
    description: s.general.description,
    announcement: s.general.announcement,
    instagram: { handle: s.social.instagram ? `@${s.social.instagram.toLowerCase()}` : "", url: s.social.instagram ? `https://www.instagram.com/${s.social.instagram}` : "" },
    telegram: { handle: s.social.telegram ? `@${s.social.telegram}` : "", url: s.social.telegram ? `https://t.me/${s.social.telegram}` : "" },
    whatsapp: { display: phoneDisplay(s.social.whatsapp), url: s.social.whatsapp ? `https://wa.me/${intl(s.social.whatsapp).slice(1)}` : "" },
    phone: { display: phoneDisplay(s.contact.phone), href: s.contact.phone ? `tel:${intl(s.contact.phone)}` : "" },
    mobile: { display: phoneDisplay(s.contact.mobile), href: s.contact.mobile ? `tel:${intl(s.contact.mobile)}` : "" },
    email: s.contact.email,
    address: { city: s.contact.city, line: s.contact.address, lat: s.contact.lat, lng: s.contact.lng },
    hours: s.contact.hours,
    ...s.shop,
  };
}

export function mapLinksFor(site: Pick<SiteInfo, "address">) {
  const { lat, lng } = site.address;
  return [
    { label: "گوگل مپ", url: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` },
    { label: "بلد", url: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=17` },
    { label: "ویز", url: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` },
  ];
}
