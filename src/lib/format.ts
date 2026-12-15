const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Converts latin digits inside any string/number to Persian digits. */
export function toFa(value: string | number): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Converts Persian/Arabic digits to latin digits (for inputs). */
export function toEn(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** 1250000 -> ۱٬۲۵۰٬۰۰۰ */
export function formatNumber(value: number): string {
  return toFa(Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
}

export function formatPrice(value: number): string {
  return `${formatNumber(value)} تومان`;
}

export function finalPrice(price: number, discount: number): number {
  if (!discount) return price;
  return Math.round((price * (100 - discount)) / 100 / 1000) * 1000;
}

export function pad2(n: number): string {
  return toFa(String(Math.max(0, n)).padStart(2, "0"));
}

const dateFmt = new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" });
const shortDateFmt = new Intl.DateTimeFormat("fa-IR", { year: "2-digit", month: "2-digit", day: "2-digit" });
const timeFmt = new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit", hour12: false });

/** "۱۴ آذر ۱۴۰۵" */
export function faDate(value: Date | string | number): string {
  return dateFmt.format(new Date(value));
}

/** "۰۵/۰۹/۱۴" */
export function faShortDate(value: Date | string | number): string {
  return shortDateFmt.format(new Date(value));
}

/** "۱۴ آذر ۱۴۰۵ · ۱۸:۲۰" */
export function faDateTime(value: Date | string | number): string {
  const d = new Date(value);
  return `${dateFmt.format(d)} · ${timeFmt.format(d)}`;
}

/** "۳ ساعت پیش" */
export function faRelative(value: Date | string | number, now = Date.now()): string {
  const diff = Math.round((now - new Date(value).getTime()) / 1000);
  if (diff < 60) return "همین الان";
  if (diff < 3600) return `${toFa(Math.floor(diff / 60))} دقیقه پیش`;
  if (diff < 86400) return `${toFa(Math.floor(diff / 3600))} ساعت پیش`;
  if (diff < 86400 * 30) return `${toFa(Math.floor(diff / 86400))} روز پیش`;
  return faDate(value);
}

/** Iran has had no DST since 2022: shop time is a fixed UTC+03:30. */
const TEHRAN_OFFSET_MIN = 210;

/** ISO date -> "YYYY-MM-DDTHH:mm" (Tehran time) for <input type="datetime-local">. */
export function toTehranInput(iso: string | Date | null | undefined): string {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + TEHRAN_OFFSET_MIN * 60_000);
  return d.toISOString().slice(0, 16);
}

/** "YYYY-MM-DDTHH:mm" (Tehran time) -> ISO string; "" for empty/invalid input. */
export function fromTehranInput(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return "";
  const d = new Date(`${value}:00+03:30`);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}
