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
