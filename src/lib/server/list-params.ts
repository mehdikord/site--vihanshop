import "server-only";
import { toEn } from "@/lib/format";

export type SearchParams = Record<string, string | string[] | undefined>;

export function param(params: SearchParams, key: string): string {
  const v = params[key];
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

/** Normalized search text (latin digits, max 100 chars). */
export function searchText(params: SearchParams, key = "q"): string {
  return toEn(param(params, key)).slice(0, 100);
}

export function pageOf(params: SearchParams): number {
  const n = Number(param(params, "page"));
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : 1;
}

export function oneOf<T extends string>(value: string, allowed: readonly T[]): T | undefined {
  return (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export function idParam(value: string): bigint | null {
  return /^\d{1,18}$/.test(value) ? BigInt(value) : null;
}
