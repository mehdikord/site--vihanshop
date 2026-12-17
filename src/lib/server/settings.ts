import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { readGroup, settingSchemas, toSiteInfo, type SettingGroup, type Settings } from "@/lib/settings";
import { db } from "./db";

/** All setting groups merged with defaults. Cached; the admin settings page expires the tag on save. */
export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");

  let rows: Array<{ key: string; value: unknown }> = [];
  try {
    rows = await db.setting.findMany({ where: { key: { in: Object.keys(settingSchemas) } } });
  } catch {
    // DB unavailable at build time — return defaults only so the build doesn't crash.
  }
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const groups = Object.keys(settingSchemas) as SettingGroup[];
  return Object.fromEntries(groups.map((g) => [g, readGroup(g, byKey.get(g))])) as Settings;
}

export async function getSiteInfo() {
  return toSiteInfo(await getSettings());
}
