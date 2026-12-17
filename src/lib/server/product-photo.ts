import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// The masks fit only these exact originals. A replacement must never inherit an old cutout.
const originals = new Map([
  ["black-matte-ceramic-set-01", "1e009c6af65b50f2a8467ea2b6e0abc125c676ebd2452eff186654c0258395a2"],
  ["cream-ceramic-set-01", "05f7506bfe11bc1f5567eff63f2756fb1c954e0e88d379fcb096eaa474cbdcbd"],
  ["double-glass-teapot-01", "03aaff3f4510ab8c6fd29b01c3a8a555ff37c4801b87175ac31eefb9be7c8409"],
]);

export function hasProductMask(name: string) {
  return originals.has(name);
}

export async function renderProductPhoto(name: string, original: Uint8Array) {
  if (originals.get(name) !== createHash("sha256").update(original).digest("hex")) return original;
  const mask = await readFile(path.join(process.cwd(), "src/assets/product-masks", `${name}.png`));
  const background = "#f8f2e7";
  const cutout = await sharp(original).joinChannel(mask).png().toBuffer();
  return sharp(cutout).trim({ threshold: 8 }).flatten({ background }).resize(1100, 1100, { fit: "contain", background })
    .extend({ top: 50, bottom: 50, left: 50, right: 50, background }).webp({ quality: 90 }).toBuffer();
}
