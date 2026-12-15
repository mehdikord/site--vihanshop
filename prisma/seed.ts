/**
 * DatabaseSeeder
 *
 *   npm run db:seed                  -> admin + base settings + provinces/cities + the real catalog
 *   SEED_DEMO=true npm run db:seed   -> the old demo catalog instead of the real one (local testing only)
 *   npm run db:seed:geo              -> only provinces & cities (from data/*.sql)
 */
import { adminSeeder } from "./seeders/admin-seeder";
import { baseSeeder } from "./seeders/base-seeder";
import { catalogSeeder } from "./seeders/catalog-seeder";
import { demoSeeder } from "./seeders/demo-seeder";
import { geoSeeder } from "./seeders/geo-seeder";
import { db, log } from "./seeders/context";

const only = process.argv.slice(2);

async function main() {
  console.log("\nSeeding database…");
  if (only.length) {
    if (only.includes("geo")) await geoSeeder();
    console.log("Done.\n");
    return;
  }
  await adminSeeder();
  await baseSeeder();
  await geoSeeder();
  if (process.env.SEED_DEMO === "true") {
    log("CatalogSeeder", "skipped (SEED_DEMO=true)");
    await demoSeeder();
  } else {
    await catalogSeeder();
  }
  console.log("Done.\n");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
