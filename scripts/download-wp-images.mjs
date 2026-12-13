#!/usr/bin/env node
/**
 * scripts/download-wp-images.mjs
 * Descarga las imágenes destacadas originales de los 30 artículos supervivientes de WordPress
 * y las optimiza localmente con sharp a 1200x675 .webp < 95 KB en public/img/wp/<slug>.webp.
 * (0 llamadas al API de OpenAI; tope de 20 imágenes IA queda 100% reservado a artículos nuevos).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SURVIVORS_PATH = path.join(ROOT, "data", "wp-survivors-raw.json");
const OUT_DIR = path.join(ROOT, "public", "img", "wp");
const MAX_BYTES = 95 * 1000;

fs.mkdirSync(OUT_DIR, { recursive: true });

const survivors = JSON.parse(fs.readFileSync(SURVIVORS_PATH, "utf8"));

async function compress(buf) {
  for (const q of [74, 66, 58, 50, 42, 34]) {
    const out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: "cover" }).webp({ quality: 36 }).toBuffer();
}

let ok = 0;
let skipped = 0;
let failed = 0;

for (const s of survivors) {
  if (!s.thumbnailUrl) {
    skipped++;
    continue;
  }
  const dest = path.join(OUT_DIR, `${s.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) {
    ok++;
    continue;
  }
  try {
    const res = await fetch(s.thumbnailUrl, {
      headers: { "User-Agent": "Mozilla/5.0 CortaTuCespedMigrator/1.0" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ab = await res.arrayBuffer();
    const webp = await compress(Buffer.from(ab));
    fs.writeFileSync(dest, webp);
    console.log(`✓ ${s.slug}.webp (${(webp.length / 1024).toFixed(1)} KB)`);
    ok++;
  } catch (e) {
    console.warn(`✗ ${s.slug} (${s.thumbnailUrl}): ${e.message}`);
    failed++;
  }
}

console.log({ total: survivors.length, ok, skipped, failed });
