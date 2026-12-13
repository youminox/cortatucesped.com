#!/usr/bin/env node
/**
 * scripts/verify-wp-migration.mjs
 * Verifica contra next start:
 * 1. Todas las 261 URLs históricas publicadas de WordPress + rutas legadas cumplen su destino exacto
 *    (200 OK en keep_and_boost, 301 de 1 solo salto -> 200 OK en change_url_301/merge_301,
 *     410 Gone en delete_prune, 0 errores 404 accidentales y 0 cadenas de redirección).
 * 2. /?p=<id> redirige con 301 o responde 410 según data/wp-id-map.json.
 * 3. /ads.txt responde 200 OK con pub-1070738569472471.
 * 4. /sitemap-index.xml y sub-sitemaps contienen SOLO URLs activas 200 OK (0 301, 0 410, 0 bóveda futura).
 * 5. Muestras de URLs en bóveda responden <meta name="robots" content="noindex, follow">.
 * Uso: node scripts/verify-wp-migration.mjs [--serve] [--base http://localhost:3126]
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3126;
const argBase = process.argv.indexOf("--base");
const BASE = argBase > -1 ? process.argv[argBase + 1] : `http://localhost:${PORT}`;
const SERVE = process.argv.includes("--serve");

let server;
if (SERVE) {
  server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: ROOT,
    stdio: "ignore",
    detached: true,
  });
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/robots.txt`);
      if (r.ok) {
        ready = true;
        break;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  if (!ready) throw new Error("No respondió next start en puerto " + PORT);
}

const stop = () => {
  if (server) {
    try {
      process.kill(-server.pid);
    } catch {}
  }
};

try {
  const { urls } = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-migrated-urls.json"), "utf8"));
  const index = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "articles-index.json"), "utf8"));
  const idMap = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-id-map.json"), "utf8"));
  const pruned410 = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "pruned-410.json"), "utf8")));
  const redirects = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "redirects.json"), "utf8")).map((r) => r.source));

  async function checkUrl(u) {
    const r = await fetch(BASE + u.path, { redirect: "manual" });
    const res = { path: u.path, expect: u.expect, status: r.status, ok: false };
    if (u.expect === 200) {
      res.ok = r.status === 200;
      if (!res.ok) res.error = `esperado 200, recibido ${r.status}`;
      return res;
    }
    if (u.expect === 410) {
      res.ok = r.status === 410;
      if (!res.ok) res.error = `esperado 410, recibido ${r.status}`;
      return res;
    }
    if (u.expect === 301) {
      if (r.status !== 301) {
        res.error = `esperado 301, recibido ${r.status}`;
        return res;
      }
      const loc = new URL(r.headers.get("location"), BASE).pathname;
      res.location = loc;
      if (u.target && loc !== u.target) {
        res.error = `destino ${loc} ≠ esperado ${u.target}`;
        return res;
      }
      const r2 = await fetch(BASE + loc, { redirect: "manual" });
      res.finalStatus = r2.status;
      res.ok = r2.status === 200;
      if (!res.ok) res.error = r2.status >= 300 && r2.status < 400 ? "cadena de redirecciones" : `destino responde ${r2.status}`;
      return res;
    }
    res.error = `expect desconocido: ${u.expect}`;
    return res;
  }

  const results = [];
  const queue = urls.slice();
  await Promise.all(
    Array.from({ length: 12 }, async () => {
      while (queue.length) {
        const u = queue.shift();
        try {
          results.push(await checkUrl(u));
        } catch (e) {
          results.push({ path: u.path, expect: u.expect, ok: false, error: String(e.message) });
        }
      }
    })
  );

  // Muestra ?p=<id>
  const idEntries = Object.entries(idMap);
  for (const [id, spec] of [
    ...idEntries.filter(([, v]) => v.status === 301).slice(0, 15),
    ...idEntries.filter(([, v]) => v.status === 410).slice(0, 15),
  ]) {
    const r = await fetch(`${BASE}/?p=${id}`, { redirect: "manual" });
    if (spec.status === 410) {
      results.push({ path: `/?p=${id}`, expect: 410, status: r.status, ok: r.status === 410, error: r.status === 410 ? undefined : `got ${r.status}` });
    } else {
      const loc = r.status === 301 ? new URL(r.headers.get("location"), BASE).pathname : null;
      const ok = r.status === 301 && loc === spec.target;
      results.push({ path: `/?p=${id}`, expect: 301, status: r.status, location: loc, ok, error: ok ? undefined : `esperado 301->${spec.target}, got ${r.status}->${loc}` });
    }
  }

  // /ads.txt
  const adsRes = await fetch(`${BASE}/ads.txt`);
  const adsText = (await adsRes.text()).trim();
  const adsOk = adsRes.status === 200 && adsText.includes("pub-1070738569472471");

  // Sitemaps
  const today = new Date().toISOString().slice(0, 10);
  const activeSet = new Set(
    index.filter((a) => a.seoStatus === "indexed" || (a.seoStatus === "vault" && a.releaseAt <= today)).map((a) => a.path)
  );
  const vaultFutureList = index.filter((a) => a.seoStatus === "vault" && a.releaseAt > today);
  const vaultFutureSet = new Set(vaultFutureList.map((a) => a.path));

  const idxRes = await fetch(`${BASE}/sitemap-index.xml`, { redirect: "manual" });
  const smXmlRes = await fetch(`${BASE}/sitemap.xml`, { redirect: "manual" });
  const idxXml = await idxRes.text();
  const smXmlText = await smXmlRes.text();
  const sitemapsDirect200 =
    idxRes.status === 200 &&
    smXmlRes.status === 200 &&
    idxXml.includes("<sitemapindex") &&
    smXmlText.includes("<sitemapindex");
  const childMaps = [...idxXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const inSitemaps = new Set();
  for (const cm of childMaps) {
    const cmRes = await fetch(BASE + cm, { redirect: "manual" });
    if (cmRes.status !== 200) throw new Error(`Sub-sitemap ${cm} respondió ${cmRes.status}`);
    const x = await cmRes.text();
    for (const m of x.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      inSitemaps.add(new URL(m[1]).pathname);
    }
  }
  const missingFromSitemap = [...activeSet].filter((p) => !inSitemaps.has(p));
  const vaultLeakedInSitemap = [...vaultFutureSet].filter((p) => inSitemaps.has(p));
  const badStatusInSitemap = [...inSitemaps].filter((p) => pruned410.has(p) || redirects.has(p));

  // Muestra bóveda noindex, follow
  const vaultNoindexChecks = [];
  for (const v of vaultFutureList.slice(0, 5)) {
    const html = await (await fetch(BASE + v.path)).text();
    const hasNoindex = /<meta[^>]+name="robots"[^>]+content="noindex,\s*follow"/i.test(html);
    vaultNoindexChecks.push({ path: v.path, ok: hasNoindex });
  }

  const urlFails = results.filter((r) => !r.ok);
  const vaultNoindexFails = vaultNoindexChecks.filter((v) => !v.ok);

  const report = {
    checkedUrls: results.length,
    urlPassed: results.length - urlFails.length,
    urlFailed: urlFails.length,
    adsOk,
    sitemapsDirect200,
    sitemapsCount: childMaps.length,
    urlsInSitemaps: inSitemaps.size,
    activeArticlesExpected: activeSet.size,
    missingFromSitemap: missingFromSitemap.length,
    vaultLeakedInSitemap: vaultLeakedInSitemap.length,
    badStatusInSitemap: badStatusInSitemap.length,
    vaultNoindexTested: vaultNoindexChecks.length,
    vaultNoindexFailed: vaultNoindexFails.length,
  };

  console.log(JSON.stringify(report, null, 2));
  if (urlFails.length) console.error("URL failures:", urlFails.slice(0, 20));
  if (missingFromSitemap.length) console.error("Missing from sitemap:", missingFromSitemap.slice(0, 10));
  if (vaultLeakedInSitemap.length) console.error("Vault leaked in sitemap:", vaultLeakedInSitemap.slice(0, 10));
  if (badStatusInSitemap.length) console.error("Bad status in sitemap:", badStatusInSitemap.slice(0, 10));
  if (vaultNoindexFails.length) console.error("Vault noindex fails:", vaultNoindexFails);

  const allOk =
    urlFails.length === 0 &&
    adsOk &&
    sitemapsDirect200 &&
    missingFromSitemap.length === 0 &&
    vaultLeakedInSitemap.length === 0 &&
    badStatusInSitemap.length === 0 &&
    vaultNoindexFails.length === 0;
  if (!allOk) process.exit(1);
} finally {
  stop();
}
