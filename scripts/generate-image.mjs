#!/usr/bin/env node
/**
 * scripts/generate-image.mjs
 * Pipeline de imágenes con TOPE ESTRICTO: exactamente 20 imágenes en artículos transaccionales.
 * - Solo procesa ítems con requiresImage === true en data/seo-plan.json
 * - Llama a la Edge Function cortatucesped-images (gpt-image-2.5-flare · quality: low · webp)
 * - Bloqueo duro local y en servidor (MAX_TOTAL_IMAGES = 20)
 * - Compresión sharp a 1200x675 .webp < 95 KB + control anti-similitud en data/used-image-prompts.json
 * Uso: node scripts/generate-image.mjs --slug <slug> | --all
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/cortatucesped-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });

const envPath = path.join(ROOT, ".env.local");
const env = Object.fromEntries(
  (fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const TOKEN = process.env.CTC_IMG_TOKEN || env.CTC_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta CTC_IMG_TOKEN en .env.local");

const log = fs.existsSync(LOG)
  ? JSON.parse(fs.readFileSync(LOG, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };
const saveLog = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 2));

const plan = fs
  .readFileSync(PLAN, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const SETTINGS = [
  "a freshly striped residential backyard lawn bordered by cedar privacy fencing and hydrangeas",
  "a sunny suburban front yard with curved stone garden beds and mature oak trees",
  "a sloped hillside residential garden with lush green fescue grass and retaining stone wall",
  "a compact modern townhouse courtyard garden with clean concrete pavers and neatly edged turf",
  "a spacious country estate lawn overlooking rolling green hills under morning sky",
  "a Mediterranean-style villa garden with olive trees, terracotta pathway and dense bermuda grass",
  "a neatly landscaped family backyard with wooden deck, trimmed boxwood hedges and bright turf",
  "a lush green orchard meadow with young fruit trees and fresh mowing lanes",
  "a quiet suburban garden lawn adjacent to a timber tool shed and flower border",
  "a wide residential corner lot with crisp lawn stripes and brick walkway",
  "a terraced residential garden with two lawn levels connected by stone steps",
  "a sunlit patio lawn bordered by lavender bushes and ornamental grasses",
  "a large rural home meadow with split-rail wooden fence and tall grass margin",
  "a tidy side-yard lawn strip beside a stone house facade and gravel edging",
  "a shaded park-like residential yard with tall pines and freshly cut ryegrass",
  "a manicured backyard putting-green style lawn beside a pergola patio",
  "a hillside country garden path lined with wild grass and thick brush edges",
  "a sunlit backyard garden shed apron with freshly swept lawn clippings and garden hose",
  "a crisp early-autumn lawn dusted with a few fallen leaves along a stone border",
  "a vibrant spring residential garden with freshly aerated green grass and blooming borders",
];

const SETTINGS_ES = [
  "en un jardín residencial recién segado con franjas limpias",
  "en un jardín delantero soleado con parterres de piedra",
  "en una parcela con pendiente suave de césped festuca",
  "en un patio urbano moderno con bordes de hormigón",
  "en una finca amplia de césped natural bajo luz de mañana",
  "en un jardín mediterráneo con olivos y césped bermuda",
  "en un jardín familiar junto a tarima de madera y setos",
  "en una pradera residencial entre árboles frutales",
  "junto a una caseta de madera y bordura de flores",
  "en un jardín esquinero amplio con sendero de ladrillo",
  "en un jardín en terrazas con escalones de piedra",
  "en un jardín soleado rodeado de lavanda y arbustos",
  "en una parcela rural amplia con valla de madera",
  "en un pasillo lateral de césped junto a fachada de piedra",
  "en un jardín arbolado con césped ray-grass denso",
  "en un césped de corte bajo junto a pérgola exterior",
  "en el borde de un terreno con maleza y hierba alta",
  "junto a la zona de mantenimiento y caseta de herramientas",
  "sobre un césped de otoño con hojas secas en el borde",
  "en un jardín de primavera recién aireado y frondoso",
];

const LIGHT = [
  "crisp natural morning sunlight casting soft shadows",
  "warm golden late-afternoon directional daylight",
  "bright even overcast outdoor daylight",
  "clear mid-morning garden sunshine with vibrant greens",
  "soft natural side sunlight highlighting cut grass blades",
];

const ANGLE = [
  "three-quarter low editorial angle with shallow depth of field",
  "slightly elevated 30-degree garden perspective showing cutting lane",
  "close-up hero framing highlighting mower deck and freshly cut turf",
  "wide environmental establishing shot of the lawn and machine",
  "dynamic ground-level angle along the mowed grass edge",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item) {
  const usedSigs = new Set(log.images.map((i) => i.signature));
  const usedSettings = new Set(log.images.map((i) => i.setting));
  let h = hash(item.slug);
  for (let k = 0; k < 500; k++, h++) {
    const idx = h % SETTINGS.length;
    const setting = SETTINGS[idx];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLE[(h >>> 5) % ANGLE.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject = item.imageSubject || `modern lawn mower for ${item.primaryKeyword}`;
    const prompt = `Photograph of ${subject}, in ${setting}, ${angle}, ${light}`;
    const alt = `${item.imageAltBase || item.title} ${SETTINGS_ES[idx]}`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function compress(buf) {
  for (const q of [72, 64, 56, 48, 42, 36]) {
    const out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: "cover" }).webp({ quality: 36 }).toBuffer();
}

async function generate(item) {
  const dest = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) {
    console.log("✓ ya existe", item.slug);
    return;
  }
  const done = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
  if (log.apiCalls >= MAX_TOTAL_IMAGES || done >= MAX_TOTAL_IMAGES) {
    throw new Error(`TOPE ALCANZADO: ${MAX_TOTAL_IMAGES} imágenes. Bloqueada cualquier llamada extra al API.`);
  }
  if (!item.requiresImage) throw new Error(`${item.slug} no tiene requiresImage: true`);

  const p = buildPrompt(item);
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", "x-ctc-token": TOKEN },
    body: JSON.stringify({ slug: item.slug, prompt: p.prompt }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`API: ${j.error || r.status}`);

  const rawBuf = Buffer.from(j.b64, "base64");
  const webp = await compress(rawBuf);
  fs.writeFileSync(dest, webp);

  log.apiCalls = (log.apiCalls || 0) + 1;
  log.images.push({
    slug: item.slug,
    file: `/img/articulos/${item.slug}.webp`,
    bytes: webp.length,
    w: 1200,
    h: 675,
    model: j.model || "gpt-image-2.5-flare",
    setting: p.setting,
    light: p.light,
    angle: p.angle,
    signature: p.signature,
    prompt: p.prompt,
    alt: p.alt,
    createdAt: new Date().toISOString(),
  });
  saveLog();
  console.log(`✓ [${log.apiCalls}/${MAX_TOTAL_IMAGES}] ${item.slug}.webp (${(webp.length / 1024).toFixed(1)} KB)`);
}

const sIdx = process.argv.indexOf("--slug");
if (sIdx > -1) {
  const sl = process.argv[sIdx + 1];
  const item = plan.find((p) => p.slug === sl);
  if (!item) throw new Error("Slug no encontrado en seo-plan.json: " + sl);
  await generate(item);
} else if (process.argv.includes("--all")) {
  const targets = plan.filter((p) => p.requiresImage);
  if (targets.length !== MAX_TOTAL_IMAGES) {
    throw new Error(`Se esperaban ${MAX_TOTAL_IMAGES} requiresImage en seo-plan.json, encontrados: ${targets.length}`);
  }
  for (const item of targets) {
    await generate(item);
  }
  console.log(`Completadas ${fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length}/${MAX_TOTAL_IMAGES} imágenes.`);
} else {
  console.error("Uso: node scripts/generate-image.mjs --slug <slug> | --all");
  process.exit(2);
}
