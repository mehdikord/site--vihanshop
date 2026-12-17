import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { finalPrice } from "../../src/lib/format";
import { SAMPLE_SKU_PREFIX } from "../../src/lib/sample-product";
import { db } from "./context";
import { samples } from "./data/samples";

// A separate, opt-in seed: never runs admin, demo, upload or migration tasks.
async function main() {
  const mode = process.argv[2] ?? "show";
  if (mode !== "show" && mode !== "hide") throw new Error("Expected show or hide");
  const skuFor = (slug: string) => SAMPLE_SKU_PREFIX + slug.toUpperCase();
  const skus = samples.map(([slug]) => skuFor(slug));
  if (mode === "hide") {
    const result = await db.product.updateMany({ where: { sku: { in: skus }, status: "published" }, data: { status: "draft" } });
    console.log(`Hidden ${result.count} sample products.`);
    return;
  }

  const categories = await db.category.findMany({ where: { isActive: true }, select: { id: true, name: true, slug: true } });
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const photos = await Promise.all(samples.map(async ([slug, , image]) => {
    const fileName = `${image}.webp`;
    const folder = /-\d\d$/.test(image) ? "products" : "samples";
    const key = `images/${folder}/${fileName}`;
    const buffer = await fs.readFile(path.join(process.cwd(), "public", key));
    const { width, height, format } = await sharp(buffer).metadata();
    if (!width || !height || format !== "webp") throw new Error(`Invalid photo for ${slug}`);
    return { path: key, fileName, originalName: fileName, width, height, size: buffer.length };
  }));

  await db.$transaction(async (tx) => {
    const existing = await tx.product.findMany({ where: { sku: { in: skus } }, select: { sku: true, status: true } });
    const known = new Map(existing.map((p) => [p.sku, p.status]));
    let created = 0;
    let restored = 0;
    for (const [i, [slug, name, , thousands, material, section, discount = 0]] of samples.entries()) {
      const category = bySlug.get(slug);
      if (!category) continue;
      const sku = skuFor(slug);
      if (known.has(sku)) {
        if (known.get(sku) === "draft") {
          await tx.product.update({ where: { sku }, data: { status: "published" } });
          restored++;
        }
        continue;
      }
      const photo = photos[i];
      const media = await tx.media.upsert({
        where: { path: photo.path }, update: {}, select: { id: true },
        create: { ...photo, mimeType: "image/webp", type: "image", extension: "webp", alt: `${name} (نمونه)`, title: `${name} (نمونه)` },
      });
      const price = thousands * 1000;
      await tx.product.create({
        data: {
          categoryId: category.id, name, sku, slug: `sample-${slug}`,
          shortDescription: `نمونه‌ای از گروه ${category.name} برای نمایش چیدمان فروشگاه.`,
          specs: [{ label: "جنس", value: material }, { label: "دسته‌بندی", value: category.name }],
          price, finalPrice: finalPrice(price, discount), discountPercent: discount,
          status: "published", stock: 0, isNew: section === "new", isDeal: section === "deal", isBestseller: section === "best",
          images: { create: { mediaId: media.id, sortOrder: 0 } },
        },
      });
      created++;
    }
    console.log(`Created ${created}, restored ${restored}, already present ${known.size - restored}.`);
  }, { timeout: 30_000 });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => db.$disconnect());
