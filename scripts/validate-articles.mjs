#!/usr/bin/env node
/**
 * scripts/validate-articles.mjs
 * Validador editorial, SEO y cronológico de artículos (content/new/*.json y content/wp/*.json).
 * Uso:
 *   node scripts/validate-articles.mjs --slug <slug>
 *   node scripts/validate-articles.mjs --batch <n> [--allow-missing-image]
 *   node scripts/validate-articles.mjs --all [--allow-missing-image]
 *   node scripts/validate-articles.mjs --wp
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const NEW_DIR = path.join(ROOT, "content", "new");
const WP_DIR = path.join(ROOT, "content", "wp");

const BANNED = [
  "en el mundo actual",
  "mantener un jardín impecable",
  "mantener un jardin impecable",
  "¡alimenta tu jardín con",
  "alimenta tu jardin con",
  "sumérgete",
  "sumergete",
  "en conclusión",
  "en conclusion",
  "es crucial destacar",
  "cabe destacar que",
  "adentrémonos",
  "no busques más",
  "en este artículo exploraremos",
  "un mundo de posibilidades",
  "sin lugar a dudas",
  "en la era actual",
  "viaje fascinante",
  "como modelo de lenguaje",
];

const strip = (h) =>
  (h || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const wc = (s) => strip(s).split(/\s+/).filter(Boolean).length;

function loadContext() {
  const plan = fs.existsSync(PLAN_PATH)
    ? fs
        .readFileSync(PLAN_PATH, "utf8")
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l))
    : [];
  const wpDocs = fs.existsSync(WP_DIR)
    ? fs
        .readdirSync(WP_DIR)
        .filter((f) => f.endsWith(".json"))
        .map((f) => JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8")))
    : [];
  const releaseByPath = new Map([
    ["/", "2026-12-12"],
    ["/calculadora-cortacesped/", "2026-12-12"],
    ["/sobre-nosotros/", "2026-12-12"],
    ...wpDocs.map((d) => [d.path, d.releaseAt || "2026-12-12"]),
    ...plan.map((p) => [p.path, p.releaseAt || "2026-12-12"]),
  ]);
  const catSlugs = new Set([
    "cortacesped-bateria",
    "cortacesped-gasolina",
    "robots-cortacesped",
    "cortacesped-electrico",
    "tractores-y-manuales",
    "desbrozadoras-y-bordes",
    "mantenimiento-y-motores",
    "cuidado-del-cesped",
  ]);
  for (const c of catSlugs) releaseByPath.set(`/${c}/`, "2026-12-12");
  return { plan, wpDocs, releaseByPath };
}

export function validateDoc(item, opts = {}) {
  const ctx = opts.ctx || loadContext();
  const errors = [];
  const dir = opts.isWp ? WP_DIR : NEW_DIR;
  const file = path.join(dir, `${item.slug}.json`);
  if (!fs.existsSync(file)) return { slug: item.slug, ok: false, words: 0, errors: ["archivo no existe"] };

  let d;
  try {
    d = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    return { slug: item.slug, ok: false, words: 0, errors: [`JSON inválido: ${e.message}`] };
  }

  const tx = (item.type || d.type) === "transactional";
  for (const k of ["title", "seoTitle", "metaDescription", "quickAnswer", "keyPoints", "html", "faqs", "products"]) {
    if (d[k] == null) errors.push(`falta ${k}`);
  }
  if (!opts.isWp) {
    if (d.slug !== item.slug) errors.push("slug distinto al plan");
    if (d.path !== item.path) errors.push(`path distinto: ${d.path} ≠ ${item.path}`);
    if (d.category !== item.category) errors.push("categoría distinta");
    if (d.type !== item.type) errors.push("type distinto");
  }
  if (errors.length) return { slug: item.slug, ok: false, words: 0, errors };

  const stLen = d.seoTitle.length;
  const mdLen = d.metaDescription.length;
  if (stLen < 42 || stLen > 68) errors.push(`seoTitle ${stLen} car. (objetivo 50-60)`);
  if (mdLen < 125 || mdLen > 165) errors.push(`metaDescription ${mdLen} car. (objetivo 140-155)`);
  if (!opts.isWp && /(?:^|-)20(?:1\d|2\d|3\d)(?:-|$)/.test(d.slug)) errors.push("año fijo en slug");

  const qaWords = wc(d.quickAnswer);
  if (qaWords < 28 || qaWords > 95) errors.push(`quickAnswer ${qaWords} palabras (30-90)`);
  if (!Array.isArray(d.keyPoints) || d.keyPoints.length < 3 || d.keyPoints.length > 6) {
    errors.push("keyPoints debe tener 3-6 ítems");
  }

  const h2Count = (d.html.match(/<h2[\s>]/gi) || []).length;
  const minH2 = tx ? 3 : 4;
  if (h2Count < minH2 || h2Count > 12) errors.push(`${h2Count} H2 (${minH2}-12)`);
  if (/<h1[\s>]/i.test(d.html)) errors.push("no se permite <h1> en el cuerpo");
  if (!tx && !/<table[\s>]/i.test(d.html)) errors.push("informativo sin tabla HTML <table>");

  if (!Array.isArray(d.faqs) || d.faqs.length < 3) {
    errors.push("mínimo 3 FAQs");
  } else {
    d.faqs.forEach((f, i) => {
      if (!f.q || !f.a || wc(f.a) < 16) errors.push(`FAQ ${i + 1} incompleta (<16 palabras)`);
    });
  }

  const prods = Array.isArray(d.products) ? d.products : [];
  if (tx) {
    if (prods.length < 4 || prods.length > 6) errors.push(`transaccional con ${prods.length} productos (4-6)`);
    prods.forEach((p, i) => {
      if (!p.name || !(p.query || p.queryES || p.queryUS)) errors.push(`producto ${i + 1} sin name/query`);
      if (!Array.isArray(p.pros) || p.pros.length < 2 || !Array.isArray(p.cons) || p.cons.length < 1) {
        errors.push(`producto ${i + 1} sin pros/cons`);
      }
      if (!p.specs || Object.keys(p.specs).length < 3) errors.push(`producto ${i + 1} con <3 specs`);
    });
    if (!d.comparison || !Array.isArray(d.comparison.columns) || !Array.isArray(d.comparison.rows) || d.comparison.rows.length < 4) {
      errors.push("transaccional sin tabla comparativa superior (comparison >=4 filas)");
    }
  } else if (prods.length < 1) {
    errors.push("informativo sin producto contextual de Amazon (products >=1)");
  }

  const prodText = prods
    .map((p) => [p.name, p.summary, p.idealFor, ...(p.pros || []), ...(p.cons || []), ...Object.values(p.specs || {})].join(" "))
    .join(" ");
  const compText = d.comparison ? [...d.comparison.columns, ...d.comparison.rows.flat()].join(" ") : "";
  const totalWords =
    wc(d.html) +
    wc(d.quickAnswer) +
    wc((d.keyPoints || []).join(" ")) +
    wc(d.faqs.map((f) => `${f.q} ${f.a}`).join(" ")) +
    wc(prodText) +
    wc(compText);

  if (tx && totalWords < 1100) errors.push(`${totalWords} palabras (<1100 mínimo transaccional)`);
  if (!tx && totalWords < 850) errors.push(`${totalWords} palabras (<850 mínimo informativo)`);

  // Muletillas prohibidas
  const fullText = strip([d.title, d.quickAnswer, d.html, d.faqs.map((f) => f.a).join(" ")].join(" ")).toLowerCase();
  for (const b of BANNED) {
    if (fullText.includes(b)) errors.push(`muletilla prohibida: "${b}"`);
  }

  // Enlaces internos válidos y sin fugas temporales hacia bóveda futura
  const selfRel = (item.seoStatus || d.seoStatus) === "indexed" ? "2026-12-12" : (item.releaseAt || d.releaseAt || "2026-12-12");
  const hrefs = [...(d.html.matchAll(/href=['"](\/[^"'#?]+)['"]/gi) || [])].map((m) =>
    m[1].endsWith("/") ? m[1] : `${m[1]}/`
  );
  if (hrefs.length < 2) errors.push(`solo ${hrefs.length} enlaces internos (mínimo 2)`);
  for (const h of hrefs) {
    if (h === d.path) continue;
    const targetRel = ctx.releaseByPath.get(h);
    if (!targetRel) {
      errors.push(`enlace interno roto: ${h}`);
    } else if (targetRel > selfRel) {
      errors.push(`fuga temporal a bóveda futura: ${h} (${targetRel} > ${selfRel})`);
    }
  }

  // Imagen obligatoria solo en requiresImage === true
  if (!opts.isWp && item.requiresImage && !opts.allowMissingImage) {
    const imgPath = path.join(ROOT, "public", "img", "articulos", `${item.slug}.webp`);
    if (!fs.existsSync(imgPath)) errors.push("falta imagen .webp requerida");
    else if (fs.statSync(imgPath).size >= 100 * 1024) errors.push("imagen .webp >= 100 KB");
  }
  if (!opts.isWp && !item.requiresImage && d.image) {
    errors.push("artículo sin requiresImage no debe llevar imagen");
  }

  return { slug: item.slug, ok: errors.length === 0, words: totalWords, errors };
}

if (path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1])) {
  const ctx = loadContext();
  const allowMissingImage = process.argv.includes("--allow-missing-image");

  if (process.argv.includes("--wp")) {
    const res = ctx.wpDocs.map((d) => validateDoc(d, { ctx, isWp: true }));
    const failed = res.filter((r) => !r.ok);
    console.log(`WP Validation: ${res.length - failed.length}/${res.length} OK`);
    if (failed.length) {
      for (const f of failed) console.error("  ✗", f.slug, `(${f.words}w)`, f.errors.join(" | "));
      process.exit(1);
    }
    process.exit(0);
  }

  let targets = [];
  const sIdx = process.argv.indexOf("--slug");
  const bIdx = process.argv.indexOf("--batch");
  if (sIdx > -1) {
    const sl = process.argv[sIdx + 1];
    const it = ctx.plan.find((p) => p.slug === sl);
    if (!it) {
      console.error("Slug no encontrado en data/seo-plan.json:", sl);
      process.exit(2);
    }
    targets = [it];
  } else if (bIdx > -1) {
    const b = Number(process.argv[bIdx + 1]);
    targets = ctx.plan.filter((p) => p.batch === b);
  } else if (process.argv.includes("--all")) {
    targets = ctx.plan;
  } else {
    console.error("Uso: --slug <slug> | --batch <n> | --all | --wp");
    process.exit(2);
  }

  const results = targets.map((t) => validateDoc(t, { ctx, allowMissingImage }));
  const failed = results.filter((r) => !r.ok);
  console.log(`Validation: ${results.length - failed.length}/${results.length} OK (${failed.length} con errores)`);
  for (const f of failed.slice(0, 30)) {
    console.error("  ✗", f.slug, `(${f.words}w):`, f.errors.join(" | "));
  }
  process.exit(failed.length ? 1 : 0);
}
