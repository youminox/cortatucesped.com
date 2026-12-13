#!/usr/bin/env node
/**
 * scripts/manage_vault.mjs
 * CLI para auditar y gestionar la Bóveda ISR de cortatucesped.com (estilo fuxion.site).
 * Uso:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const cmd = process.argv[2] || "status";
const today = new Date().toISOString().slice(0, 10);

if (cmd === "status") {
  const index = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : [];
  const active = index.filter((a) => a.seoStatus === "indexed" || a.releaseAt <= today);
  const vault = index.filter((a) => a.seoStatus === "vault" && a.releaseAt > today);
  const dates = vault.map((v) => v.releaseAt).sort();
  const byMonth = {};
  for (const v of vault) {
    const ym = v.releaseAt.slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }
  console.log(
    JSON.stringify(
      {
        today,
        totalArticles: index.length,
        publishedActive: active.length,
        wpActive: active.filter((a) => a.source === "wp").length,
        newActive: active.filter((a) => a.source === "new").length,
        inVaultFuture: vault.length,
        vaultWindow: dates.length ? `${dates[0]} -> ${dates[dates.length - 1]}` : null,
        monthlyVaultSchedule: byMonth,
      },
      null,
      2
    )
  );
  process.exit(0);
}

if (cmd === "release") {
  const idx = process.argv.indexOf("--count");
  const count = idx > -1 ? Number(process.argv[idx + 1]) : 0;
  if (!Number.isInteger(count) || count <= 0) {
    console.error("Uso: node scripts/manage_vault.mjs release --count <N>");
    process.exit(1);
  }
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
  const nextVault = index
    .filter((a) => a.seoStatus === "vault" && a.releaseAt > today)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  const releasedSlugs = new Set();
  for (const item of nextVault) {
    const filePath = path.join(ROOT, item.file);
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    doc.seoStatus = "indexed";
    doc.releaseAt = today;
    doc.datePublished = today;
    doc.dateModified = today;
    fs.writeFileSync(filePath, JSON.stringify(doc));
    releasedSlugs.add(item.slug);
  }

  if (fs.existsSync(PLAN_PATH)) {
    const plan = fs
      .readFileSync(PLAN_PATH, "utf8")
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));
    for (const p of plan) {
      if (releasedSlugs.has(p.slug)) {
        p.seoStatus = "indexed";
        p.releaseAt = today;
      }
    }
    fs.writeFileSync(PLAN_PATH, plan.map((o) => JSON.stringify(o)).join("\n") + "\n", "utf8");
  }

  execSync("node scripts/build-index.mjs", { cwd: ROOT, stdio: "inherit" });
  console.log(`Liberados anticipadamente ${releasedSlugs.size} artículos con fecha ${today}.`);
  process.exit(0);
}

console.error(`Comando desconocido: ${cmd}. Usa "status" o "release --count N".`);
process.exit(1);
