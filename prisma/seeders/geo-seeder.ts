import fs from "node:fs/promises";
import path from "node:path";
import { db, log } from "./context";

/**
 * GeoSeeder — fills `provinces` and `cities` from the SQL dumps in /data.
 *
 *   data/provinces.sql   INSERT INTO `provinces` VALUES (id, 'name', deleted_at, created_at, updated_at);
 *   data/cities.sql      INSERT INTO `cities` VALUES (id, province_id, 'name', deleted_at, created_at, updated_at);
 *
 * Ids are kept exactly as in the dumps (addresses reference them), names are cleaned up
 * (stray "\n", Arabic ي/ك, double spaces) and soft-deleted rows are skipped.
 * Safe to re-run: missing rows are inserted and renamed rows are updated.
 */

const DATA_DIR = path.join(process.cwd(), "data");

type SqlValue = string | number | null;

/** Parses the values of every `INSERT INTO \`table\` VALUES (...)` statement of a MySQL dump. */
function parseInserts(sql: string, table: string): SqlValue[][] {
  const rows: SqlValue[][] = [];
  const marker = `INSERT INTO \`${table}\` VALUES (`;
  let from = 0;
  for (;;) {
    const start = sql.indexOf(marker, from);
    if (start === -1) break;
    let i = start + marker.length;
    const row: SqlValue[] = [];

    while (i < sql.length) {
      while (sql[i] === " ") i++;
      if (sql[i] === "'") {
        // quoted string with MySQL escapes
        let value = "";
        i++;
        while (i < sql.length) {
          const ch = sql[i];
          if (ch === "\\") {
            const next = sql[i + 1];
            value += next === "n" ? "\n" : next === "r" ? "\r" : next === "t" ? "\t" : next === "0" ? "" : next;
            i += 2;
          } else if (ch === "'" && sql[i + 1] === "'") {
            value += "'";
            i += 2;
          } else if (ch === "'") {
            i++;
            break;
          } else {
            value += ch;
            i++;
          }
        }
        row.push(value);
      } else {
        let raw = "";
        while (i < sql.length && sql[i] !== "," && sql[i] !== ")") raw += sql[i++];
        raw = raw.trim();
        row.push(raw.toUpperCase() === "NULL" ? null : Number(raw));
      }
      while (sql[i] === " ") i++;
      if (sql[i] === ",") {
        i++;
        continue;
      }
      if (sql[i] === ")") i++;
      break;
    }

    rows.push(row);
    from = i;
  }
  return rows;
}

/** Trims, removes line breaks and unifies Arabic letters with their Persian forms. */
function cleanName(value: SqlValue): string {
  return String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function readDump(file: string): Promise<string> {
  try {
    return await fs.readFile(path.join(DATA_DIR, file), "utf8");
  } catch {
    throw new Error(`GeoSeeder: data/${file} was not found`);
  }
}

export async function geoSeeder() {
  const [provincesSql, citiesSql] = await Promise.all([readDump("provinces.sql"), readDump("cities.sql")]);

  // (id, name, deleted_at, created_at, updated_at)
  const provinces = parseInserts(provincesSql, "provinces")
    .filter((r) => r[2] === null)
    .map((r) => ({ id: BigInt(r[0] as number), name: cleanName(r[1]) }))
    .filter((p) => p.name);

  // (id, province_id, name, deleted_at, created_at, updated_at)
  const provinceIds = new Set(provinces.map((p) => p.id));
  const parsedCities = parseInserts(citiesSql, "cities").filter((r) => r[3] === null);
  const withProvince = parsedCities
    .filter((r) => r[1] !== null && provinceIds.has(BigInt(r[1] as number)))
    .map((r) => ({ id: BigInt(r[0] as number), provinceId: BigInt(r[1] as number), name: cleanName(r[2]) }));
  const cities = withProvince.filter((c) => c.name);
  const skipped = [
    parsedCities.length - withProvince.length && `${parsedCities.length - withProvince.length} without a province`,
    withProvince.length - cities.length && `${withProvince.length - cities.length} with an empty name`,
  ].filter(Boolean);

  if (!provinces.length || !cities.length) throw new Error("GeoSeeder: no rows could be read from the SQL dumps");

  // provinces
  const existingProvinces = new Map((await db.province.findMany({ select: { id: true, name: true } })).map((p) => [p.id, p.name]));
  const newProvinces = provinces.filter((p) => !existingProvinces.has(p.id));
  if (newProvinces.length) await db.province.createMany({ data: newProvinces, skipDuplicates: true });
  let renamed = 0;
  for (const p of provinces) {
    const current = existingProvinces.get(p.id);
    if (current !== undefined && current !== p.name) {
      await db.province.update({ where: { id: p.id }, data: { name: p.name } });
      renamed++;
    }
  }
  log("GeoSeeder", `${provinces.length} provinces (${newProvinces.length} new, ${renamed} updated)`);

  // cities
  const existingCities = new Map((await db.city.findMany({ select: { id: true, name: true, provinceId: true } })).map((c) => [c.id, c]));
  const newCities = cities.filter((c) => !existingCities.has(c.id));
  for (let i = 0; i < newCities.length; i += 200) {
    await db.city.createMany({ data: newCities.slice(i, i + 200), skipDuplicates: true });
  }
  let changed = 0;
  for (const c of cities) {
    const current = existingCities.get(c.id);
    if (current && (current.name !== c.name || current.provinceId !== c.provinceId)) {
      await db.city.update({ where: { id: c.id }, data: { name: c.name, provinceId: c.provinceId } });
      changed++;
    }
  }
  log("GeoSeeder", `${cities.length} cities (${newCities.length} new, ${changed} updated${skipped.length ? `; skipped ${skipped.join(", ")}` : ""})`);
}
