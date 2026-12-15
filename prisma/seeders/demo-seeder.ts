import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { MEDIA_EXTENSIONS, extensionOf } from "../../src/lib/media";
import { finalPrice } from "../../src/lib/format";
import { categories } from "./data/categories";
import { colors, products } from "./data/products";
import { getReviews, testimonials } from "./data/reviews";
import { blogCategories, blogPosts } from "./data/blog";
import { bucket, db, log, s3 } from "./context";

/**
 * Demo catalog: moves the original static catalog (products, categories, images,
 * reviews, testimonials) into the database and the media library, plus a few blog posts.
 * Safe to re-run: existing rows are kept, already uploaded files are not uploaded again.
 */

const PUBLIC_DIR = path.join(process.cwd(), "public");

type FolderSpec = { name: string; slug: string; parent?: string };

async function ensureFolder(spec: FolderSpec) {
  const parent = spec.parent ? await db.mediaFolder.findUniqueOrThrow({ where: { path: spec.parent } }) : null;
  const fullPath = parent ? `${parent.path}/${spec.slug}` : spec.slug;
  return db.mediaFolder.upsert({
    where: { path: fullPath },
    update: {},
    create: { name: spec.name, slug: spec.slug, path: fullPath, parentId: parent?.id ?? null },
  });
}

async function exists(key: string) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

/** Uploads a local file (from /public) into a media folder and registers it. */
async function importFile(localPath: string, folder: { id: bigint; path: string }, alt?: string) {
  const fileName = path.basename(localPath).toLowerCase();
  const key = `${folder.path}/${fileName}`;
  const found = await db.media.findUnique({ where: { path: key } });
  if (found) return found;

  const ext = extensionOf(fileName);
  const info = MEDIA_EXTENSIONS[ext];
  const buffer = await fs.readFile(localPath);
  const meta = info.kind === "image" ? await sharp(buffer).metadata() : null;

  if (!(await exists(key))) {
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: buffer, ContentType: info.mime, ACL: "private" }));
  }

  return db.media.create({
    data: {
      folderId: folder.id,
      path: key,
      fileName,
      originalName: path.basename(localPath),
      mimeType: info.mime,
      extension: ext,
      type: info.kind,
      size: buffer.length,
      width: meta?.width ?? null,
      height: meta?.height ?? null,
      alt: alt ?? null,
    },
  });
}

async function importDirectory(dir: string, folder: { id: bigint; path: string }) {
  const files = (await fs.readdir(dir)).filter((f) => MEDIA_EXTENSIONS[extensionOf(f)]).sort();
  const result = new Map<string, bigint>();
  // small concurrency to be gentle with the storage API
  for (let i = 0; i < files.length; i += 6) {
    const batch = files.slice(i, i + 6);
    const rows = await Promise.all(batch.map((f) => importFile(path.join(dir, f), folder)));
    rows.forEach((row, j) => result.set(batch[j].toLowerCase(), row.id));
    process.stdout.write(`\r  ${"MediaSeeder".padEnd(20)} ${Math.min(i + 6, files.length)}/${files.length} files → /${folder.path}   `);
  }
  process.stdout.write("\n");
  return result;
}

const paragraphs = (lines: string[]) => lines.map((l) => `<p>${l}</p>`).join("");

export async function demoSeeder() {
  /* ---------------- media ---------------- */
  await ensureFolder({ name: "محصولات", slug: "products" });
  const productFolder = await ensureFolder({ name: "تصاویر محصولات", slug: "images", parent: "products" });
  await ensureFolder({ name: "وبلاگ", slug: "blog" });
  const blogFolder = await ensureFolder({ name: "کاور نوشته‌ها", slug: "covers", parent: "blog" });

  const productMedia = await importDirectory(path.join(PUBLIC_DIR, "images", "products"), productFolder);
  const blogMedia = await importDirectory(path.join(PUBLIC_DIR, "images", "banners"), blogFolder);
  const mediaIdFor = (publicPath: string) => productMedia.get(path.basename(publicPath).toLowerCase()) ?? null;

  if ((await db.product.count()) > 0) {
    log("CatalogSeeder", "products already exist — catalog skipped");
  } else {
    /* ---------------- attributes ---------------- */
    const colorIds = new Map<string, bigint>();
    for (const [i, c] of Object.values(colors).entries()) {
      const row = await db.color.upsert({ where: { name: c.name }, update: {}, create: { name: c.name, hex: c.hex, sortOrder: i } });
      colorIds.set(c.name, row.id);
    }
    const materialIds = new Map<string, bigint>();
    for (const [i, name] of Array.from(new Set(products.map((p) => p.material))).entries()) {
      const row = await db.material.upsert({ where: { name }, update: {}, create: { name, sortOrder: i } });
      materialIds.set(name, row.id);
    }
    log("AttributeSeeder", `${colorIds.size} colors, ${materialIds.size} materials`);

    /* ---------------- categories ---------------- */
    const categoryIds = new Map<string, bigint>();
    for (const [i, c] of categories.entries()) {
      const row = await db.category.upsert({
        where: { slug: c.slug },
        update: {},
        create: { name: c.name, slug: c.slug, tagline: c.tagline, tone: c.tone, sortOrder: i, imageId: mediaIdFor(c.image) },
      });
      categoryIds.set(c.slug, row.id);
    }
    log("CategorySeeder", `${categoryIds.size} categories`);

    /* ---------------- products + reviews ---------------- */
    const dealEndsAt = new Date(Date.now() + 3 * 24 * 3600 * 1000);
    let reviewCount = 0;
    for (const p of products) {
      const reviews = getReviews(p.id);
      const approved = reviews.length;
      const avg = approved ? reviews.reduce((s, r) => s + r.rating, 0) / approved : 0;
      const imageIds = Array.from(new Set(p.images.map(mediaIdFor).filter((id): id is bigint => id !== null)));

      await db.product.create({
        data: {
          name: p.name,
          slug: p.slug,
          sku: `VH-${String(p.id).padStart(4, "0")}`,
          categoryId: categoryIds.get(p.category)!,
          colorId: colorIds.get(p.color.name) ?? null,
          materialId: materialIds.get(p.material) ?? null,
          shortDescription: p.short,
          description: paragraphs(p.description),
          features: p.features,
          specs: p.specs,
          price: p.price,
          discountPercent: p.discount,
          finalPrice: finalPrice(p.price, p.discount),
          stock: p.stock,
          soldCount: p.sold,
          ratingAvg: Math.round(avg * 10) / 10,
          reviewsCount: approved,
          isNew: p.isNew,
          isBestseller: p.isBestseller,
          isDeal: p.isDeal,
          dealEndsAt: p.isDeal ? dealEndsAt : null,
          status: "published",
          createdAt: new Date(p.createdAt),
          images: { create: imageIds.map((mediaId, sortOrder) => ({ mediaId, sortOrder })) },
          reviews: {
            create: reviews.map((r) => ({
              authorName: r.author,
              city: r.city,
              rating: r.rating,
              title: r.title,
              body: r.body,
              isVerifiedBuyer: r.verified,
              status: "approved" as const,
              createdAt: new Date(r.createdAt),
            })),
          },
        },
      });
      reviewCount += approved;
    }
    log("ProductSeeder", `${products.length} products, ${reviewCount} reviews`);
  }

  /* ---------------- testimonials ---------------- */
  if ((await db.testimonial.count()) === 0) {
    await db.testimonial.createMany({
      data: testimonials.map((t, i) => ({ name: t.name, city: t.city, rating: t.rating, text: t.text, productName: t.product, tone: t.tone, sortOrder: i })),
    });
    log("TestimonialSeeder", `${testimonials.length} testimonials`);
  }

  /* ---------------- blog ---------------- */
  if ((await db.post.count()) === 0) {
    const admin = await db.admin.findFirst({ orderBy: { id: "asc" } });
    const catIds = new Map<string, bigint>();
    for (const [i, c] of blogCategories.entries()) {
      const row = await db.postCategory.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, sortOrder: i } });
      catIds.set(c.slug, row.id);
    }
    for (const post of blogPosts) {
      const coverId = blogMedia.get(post.cover) ?? productMedia.get(post.cover) ?? null;
      await db.post.create({
        data: {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          status: "published",
          publishedAt: new Date(post.publishedAt),
          createdAt: new Date(post.publishedAt),
          postCategoryId: catIds.get(post.category) ?? null,
          authorId: admin?.id ?? null,
          coverId,
        },
      });
    }
    log("BlogSeeder", `${blogCategories.length} categories, ${blogPosts.length} posts`);
  }
}
