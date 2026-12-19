import path from "node:path";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { catalogCategories, catalogColors, catalogMaterials, catalogProducts, type MediaSpec } from "./data/catalog";
import { bucket, db, log, s3 } from "./context";

/**
 * CatalogSeeder — the real Vihan Shop catalog (see ./data/catalog.ts).
 *
 * Images are already in the bucket; this only registers them in the media library and
 * links them. Safe to re-run: existing rows are left untouched.
 */

async function ensureFolder(name: string, slug: string, parentPath?: string) {
  const parent = parentPath ? await db.mediaFolder.findUniqueOrThrow({ where: { path: parentPath } }) : null;
  const fullPath = parent ? `${parent.path}/${slug}` : slug;
  return db.mediaFolder.upsert({
    where: { path: fullPath },
    update: {},
    create: { name, slug, path: fullPath, parentId: parent?.id ?? null },
  });
}

async function inBucket(key: string) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

async function registerMedia(spec: MediaSpec, folderId: bigint) {
  const found = await db.media.findUnique({ where: { path: spec.path } });
  if (found) return found.id;
  if (!(await inBucket(spec.path))) log("CatalogSeeder", `\x1b[33mwarning\x1b[0m ${spec.path} is not in bucket "${bucket}"`);
  const fileName = path.posix.basename(spec.path);
  const row = await db.media.create({
    data: {
      folderId,
      path: spec.path,
      fileName,
      originalName: fileName,
      mimeType: "image/webp",
      extension: "webp",
      type: "image",
      size: spec.size,
      width: spec.width,
      height: spec.height,
      alt: spec.alt,
      title: spec.alt,
    },
  });
  return row.id;
}

export async function catalogSeeder() {
  /* media folders */
  await ensureFolder("دسته‌بندی‌ها", "categories");
  const categoryFolder = await ensureFolder("تصاویر دسته‌بندی‌ها", "images", "categories");
  await ensureFolder("محصولات", "products");
  const productFolder = await ensureFolder("تصاویر محصولات", "images", "products");

  /* categories (two levels) */
  const categoryIds = new Map<string, bigint>();
  let subCount = 0;
  for (const [i, c] of catalogCategories.entries()) {
    const imageId = await registerMedia(c.image, categoryFolder.id);
    const parent = await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { name: c.name, slug: c.slug, tagline: c.tagline, tone: c.tone, sortOrder: i, imageId },
    });
    categoryIds.set(c.slug, parent.id);
    for (const [j, child] of c.children.entries()) {
      const row = await db.category.upsert({
        where: { slug: child.slug },
        update: { parentId: parent.id },
        create: { name: child.name, slug: child.slug, parentId: parent.id, tone: c.tone, sortOrder: j },
      });
      categoryIds.set(child.slug, row.id);
      subCount++;
    }
  }
  log("CategorySeeder", `${catalogCategories.length} categories, ${subCount} sub categories`);

  /* attributes */
  const colorIds = new Map<string, bigint>();
  for (const [i, c] of catalogColors.entries()) {
    const row = await db.color.upsert({ where: { name: c.name }, update: {}, create: { name: c.name, hex: c.hex, sortOrder: i } });
    colorIds.set(c.name, row.id);
  }
  const materialIds = new Map<string, bigint>();
  for (const [i, name] of catalogMaterials.entries()) {
    const row = await db.material.upsert({ where: { name }, update: {}, create: { name, sortOrder: i } });
    materialIds.set(name, row.id);
  }
  log("AttributeSeeder", `${colorIds.size} colors, ${materialIds.size} materials`);

  /* products — drafts until the owner sets price & stock */
  let created = 0;
  for (const p of catalogProducts) {
    if (await db.product.findUnique({ where: { slug: p.slug } })) continue;
    const categoryId = categoryIds.get(p.category);
    if (!categoryId) throw new Error(`CatalogSeeder: unknown category "${p.category}" for ${p.slug}`);
    const imageIds: bigint[] = [];
    for (const image of p.images) imageIds.push(await registerMedia(image, productFolder.id));
    await db.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        categoryId,
        colorId: colorIds.get(p.color) ?? null,
        materialId: materialIds.get(p.material) ?? null,
        shortDescription: p.shortDescription,
        description: p.description,
        specs: p.specs,
        price: 0,
        finalPrice: 0,
        stock: 0,
        status: "draft",
        images: { create: imageIds.map((mediaId, sortOrder) => ({ mediaId, sortOrder })) },
      },
    });
    created++;
  }
  log("ProductSeeder", `${created} products created as drafts (set price & stock in the admin panel)`);
}
