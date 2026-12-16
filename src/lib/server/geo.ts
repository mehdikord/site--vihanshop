import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { GeoProvince } from "@/lib/account";
import { TAGS } from "@/lib/cache-tags";
import { db, dbOrEmpty } from "./db";

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "fa");

/** All provinces with their cities, alphabetically (small: ~32 provinces, ~430 cities). */
export async function getGeo(): Promise<GeoProvince[]> {
  "use cache";
  cacheTag(TAGS.geo);
  cacheLife("max");
  const provinces = await dbOrEmpty(() => db.province.findMany({
    select: { id: true, name: true, cities: { select: { id: true, name: true } } },
  }), []);
  return provinces
    .map((p) => ({ id: Number(p.id), name: p.name, cities: p.cities.map((c) => ({ id: Number(c.id), name: c.name })).sort(byName) }))
    .sort(byName);
}
