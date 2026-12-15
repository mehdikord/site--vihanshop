/** Customer account shapes and helpers shared by the server and the browser. */

/** The signed-in customer as the browser sees it (no sensitive fields). */
export type SessionUser = {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  /** "سارا محمدی", or "" when the name is not set yet */
  fullName: string;
};

export function fullNameOf(u: { firstName?: string | null; lastName?: string | null }): string {
  return [u.firstName, u.lastName].filter(Boolean).join(" ").trim();
}

/** First letter of the first name (or "و" for Vihan) for avatars. */
export function initialOf(u: { firstName?: string | null; lastName?: string | null }): string {
  return (u.firstName?.trim()[0] ?? u.lastName?.trim()[0] ?? "و").toUpperCase();
}

/** "سارا" or a friendly fallback for greetings. */
export function greetingName(u: { firstName?: string | null }): string {
  return u.firstName?.trim() || "دوست عزیز";
}

/** 09123456789 -> 0912 345 6789 (latin digits; wrap with toFa for display) */
export function formatMobile(phone: string): string {
  return phone.length === 11 ? `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}` : phone;
}

export type GeoCity = { id: number; name: string };
export type GeoProvince = { id: number; name: string; cities: GeoCity[] };

export type AddressItem = {
  id: number;
  provinceId: number;
  provinceName: string;
  cityId: number;
  cityName: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
};

/** Only same-site paths are accepted as a post-login destination (no open redirect). */
export function safeNext(next: string | null | undefined, fallback = "/users"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\") || next.startsWith("/login") || next.startsWith("/admins") || next.length > 300) {
    return fallback;
  }
  return next;
}
