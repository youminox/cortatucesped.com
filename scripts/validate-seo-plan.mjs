#!/usr/bin/env node
/**
 * scripts/validate-seo-plan.mjs
 * Verifica matemáticamente data/seo-plan.json:
 * - Exactamente 1,600 líneas (800 transactional + 800 informational)
 * - Exactamente 20 requiresImage: true (todos transactional y seoStatus: "indexed" en Día 1)
 * - Exactamente 320 indexed (20%) y 1,280 vault (80%)
 * - 0 colisiones de slug, path o primaryKeyword entre sí y frente a los 30 WP depurados
 * - 0 enlaces linkTo hacia fechas futuras (releaseAt > propio)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const WP_DIR = path.join(ROOT, "content", "wp");

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const wpDocs = fs
  .readdirSync(WP_DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8")));

const errors = [];
if (plan.length !== 1600) errors.push(`Total ${plan.length} ≠ 1600`);
const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
if (tx.length !== 800) errors.push(`Transactional ${tx.length} ≠ 800`);
if (info.length !== 800) errors.push(`Informational ${info.length} ≠ 800`);

const reqImg = plan.filter((p) => p.requiresImage);
if (reqImg.length !== 20) errors.push(`requiresImage ${reqImg.length} ≠ 20`);
if (reqImg.some((p) => p.type !== "transactional" || p.seoStatus !== "indexed")) {
  errors.push("Todos los requiresImage deben ser transactional e indexed en Día 1");
}

const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (indexed.length !== 320) errors.push(`indexed ${indexed.length} ≠ 320`);
if (vault.length !== 1280) errors.push(`vault ${vault.length} ≠ 1280`);

const slugs = new Set(wpDocs.map((d) => d.slug));
const paths = new Set(wpDocs.map((d) => d.path));
const kws = new Set(wpDocs.map((d) => (d.primaryKeyword || "").toLowerCase().trim()));
const relMap = new Map([
  ...wpDocs.map((d) => [d.path, d.releaseAt || "2026-12-12"]),
  ...plan.map((p) => [p.path, p.releaseAt]),
]);

const byCat = {};
const byDay = {};
for (const p of plan) {
  if (slugs.has(p.slug)) errors.push(`Colisión slug: ${p.slug}`);
  if (paths.has(p.path)) errors.push(`Colisión path: ${p.path}`);
  const k = p.primaryKeyword.toLowerCase().trim();
  if (kws.has(k)) errors.push(`Colisión keyword: ${p.primaryKeyword}`);
  if (/(?:^|-)20(?:1\d|2\d|3\d)(?:-|$)/.test(p.slug)) errors.push(`Año fijo en slug: ${p.slug}`);
  slugs.add(p.slug);
  paths.add(p.path);
  kws.add(k);
  byCat[p.category] = (byCat[p.category] || 0) + 1;
  if (p.seoStatus === "vault") byDay[p.releaseAt] = (byDay[p.releaseAt] || 0) + 1;
  for (const l of p.linkTo || []) {
    const tRel = relMap.get(l);
    if (!tRel) errors.push(`linkTo inexistente en ${p.slug}: ${l}`);
    else if (tRel > p.releaseAt) errors.push(`linkTo futuro en ${p.slug}: ${l} (${tRel} > ${p.releaseAt})`);
  }
}

const dayCounts = Object.values(byDay);
const maxPerDay = Math.max(...dayCounts);
const minPerDay = Math.min(...dayCounts);
if (maxPerDay > 6 || minPerDay < 5) {
  errors.push(`Cuota diaria de bóveda irregular: min=${minPerDay}, max=${maxPerDay}`);
}

console.log(
  JSON.stringify(
    {
      total: plan.length,
      transactional: tx.length,
      informational: info.length,
      requiresImage: reqImg.length,
      indexedDay1: indexed.length,
      vaultCount: vault.length,
      vaultDays: Object.keys(byDay).length,
      vaultRange: `${Object.keys(byDay).sort()[0]} -> ${Object.keys(byDay).sort().at(-1)}`,
      dailyQuotaRange: `${minPerDay}-${maxPerDay}/día`,
      byCategory: byCat,
      errorsCount: errors.length,
    },
    null,
    2
  )
);

if (errors.length) {
  console.error("Errores:", errors.slice(0, 20));
  process.exit(1);
}
