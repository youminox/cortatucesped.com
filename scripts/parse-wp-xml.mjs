#!/usr/bin/env node
/**
 * scripts/parse-wp-xml.mjs
 * Procesa cortatucsped.WordPress.2026-12-12.xml y aplica la clasificación quirúrgica aprobada:
 * - 6 keep_and_boost (3 páginas + 3 posts Submitted and indexed en GSC -> 200 OK intactas)
 * - 29 change_url_301 (2 páginas + 27 posts maestros -> 301 directo de 1 salto a Silos limpios)
 * - 20 merge_301 (+ borrador ?p=195 -> 301 directo de 1 salto absorbiendo canibalizaciones)
 * - 206 delete_prune (+ /cluster/ privada -> 410 Gone con X-Robots-Tag: noindex, nofollow)
 *
 * Genera:
 *   data/wp-migration-decisions.json
 *   data/redirects.json
 *   data/pruned-410.json
 *   data/wp-id-map.json
 *   data/wp-migrated-urls.json
 *   data/wp-survivors-raw.json (insumo para descarga de imágenes y potenciación editorial)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const XML_PATH = path.join(ROOT, "cortatucsped.WordPress.2026-12-12.xml");
const DATA_DIR = path.join(ROOT, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

const xml = fs.readFileSync(XML_PATH, "utf8");

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([\\s\\S]*?))</${tag}>`, "i");
  const m = block.match(re);
  if (!m) return "";
  return (m[1] !== undefined ? m[1] : m[2] || "").trim();
}

function extractPostmeta(block) {
  const map = {};
  const re = /<wp:postmeta>([\s\S]*?)<\/wp:postmeta>/gi;
  let m;
  while ((m = re.exec(block))) {
    const k = extractTag(m[1], "wp:meta_key");
    const v = extractTag(m[1], "wp:meta_value");
    if (k) map[k] = v;
  }
  return map;
}

function normalizePath(urlStr) {
  try {
    const u = new URL(urlStr);
    let p = u.pathname;
    if (!p.endsWith("/")) p += "/";
    return p;
  } catch {
    return "/";
  }
}

const items = [];
const attachments = new Map();
const itemRe = /<item>([\s\S]*?)<\/item>/gi;
let m;
while ((m = itemRe.exec(xml))) {
  const block = m[1];
  const postType = extractTag(block, "wp:post_type");
  const status = extractTag(block, "wp:status");
  const id = Number(extractTag(block, "wp:post_id"));
  const title = extractTag(block, "title");
  const link = extractTag(block, "link");
  const slug = extractTag(block, "wp:post_name");
  const postDate = extractTag(block, "wp:post_date").slice(0, 10);
  const content = extractTag(block, "content:encoded");
  const meta = extractPostmeta(block);
  if (postType === "attachment") {
    attachments.set(String(id), extractTag(block, "wp:attachment_url"));
  } else if (postType === "post" || postType === "page") {
    const cats = [];
    const catRe = /<category\s+domain="category"\s+nicename="([^"]+)"/gi;
    let cm;
    while ((cm = catRe.exec(block))) cats.push(cm[1]);
    items.push({
      id,
      postType,
      status,
      title,
      link,
      oldPath: normalizePath(link),
      slug,
      postDate,
      cats,
      thumbnailId: meta._thumbnail_id || "",
      rawHtml: content,
    });
  }
}

// Decisiones quirúrgicas aprobadas sobre las 261 URLs publicadas + 2 no publicadas
const KEEP_PAGES = {
  237: { target: "/", reason: "Home principal — keep_and_boost con diseño prunex1.com y galería real de 20 fotos" },
  10: { target: "/aviso-legal/", reason: "Página legal institucional — actualizada a CARLOS LINGAN BORJA" },
  12: { target: "/politica-de-cookies/", reason: "Página legal cookies — actualizada con AdSense y Amazon" },
};

const KEEP_POSTS = {
  146: {
    target: "/curiosidades/que-aceite-lleva-un-corta-cesped-descubre-el-lubricante-ideal-para-tu-maquina/",
    hubCategory: "mantenimiento-y-motores",
    cluster: "mantenimiento",
    type: "informational",
    primaryKeyword: "qué aceite lleva un cortacésped",
    reason: "URL #1 en GSC (134 imp, Submitted and indexed) — mantener 200 OK intacta y absorber IDs 149 y 134",
  },
  152: {
    target: "/curiosidades/que-combustible-lleva-la-maquina-de-cortar-pasto-alimenta-tu-jardin-con-la-energia-adecuada/",
    hubCategory: "mantenimiento-y-motores",
    cluster: "mantenimiento",
    type: "informational",
    primaryKeyword: "qué gasolina lleva un cortacésped",
    reason: "URL Submitted and indexed en GSC (14 imp, pos. 5.0 últimos 3m) — mantener 200 OK y optimizar CTR",
  },
  164: {
    target: "/curiosidades/que-es-mejor-podadora-electrica-o-de-gasolina-descubre-la-opcion-ideal-para-tu-jardin/",
    hubCategory: "cortacesped-gasolina",
    cluster: "gasolina",
    type: "transactional",
    primaryKeyword: "cortacésped eléctrico o de gasolina",
    reason: "URL Submitted and indexed en GSC (13 imp, pos. 3.0 últimos 3-6m) — mantener 200 OK y potenciar comparativa",
  },
};

const CHANGE_PAGES = {
  3: { target: "/politica-de-privacidad/", reason: "Slug heredado en inglés (/privacy-policy/) migrado a español con 301" },
  14: { target: "/sobre-nosotros/", reason: "Concentrar autoridad E-E-A-T de /hola-hablamos/ en /sobre-nosotros/ con 301" },
};

const CHANGE_POSTS = {
  212: { target: "/cortacesped-gasolina/mejores-cortacespedes-gasolina-nafteros/", hubCategory: "cortacesped-gasolina", cluster: "gasolina", type: "transactional", primaryKeyword: "mejores cortacéspedes de gasolina" },
  203: { target: "/cortacesped-electrico/mejores-cortacespedes-electricos/", hubCategory: "cortacesped-electrico", cluster: "electrico", type: "transactional", primaryKeyword: "mejores cortacéspedes eléctricos" },
  234: { target: "/robots-cortacesped/mejores-robots-cortacesped/", hubCategory: "robots-cortacesped", cluster: "robots", type: "transactional", primaryKeyword: "mejores robots cortacésped" },
  228: { target: "/tractores-y-manuales/mejores-tractores-cortacesped/", hubCategory: "tractores-y-manuales", cluster: "tractores-manuales", type: "transactional", primaryKeyword: "mejores tractores cortacésped" },
  209: { target: "/tractores-y-manuales/mejores-cortacespedes-manuales-helicoidales/", hubCategory: "tractores-y-manuales", cluster: "tractores-manuales", type: "transactional", primaryKeyword: "mejores cortacéspedes manuales helicoidales" },
  200: { target: "/desbrozadoras-y-bordes/mejores-desbrozadoras-electricas/", hubCategory: "desbrozadoras-y-bordes", cluster: "desbrozadoras", type: "transactional", primaryKeyword: "mejores desbrozadoras eléctricas" },
  206: { target: "/desbrozadoras-y-bordes/mejores-bordeadoras-orilladoras-cesped/", hubCategory: "desbrozadoras-y-bordes", cluster: "desbrozadoras", type: "transactional", primaryKeyword: "mejores bordeadoras y orilladoras de césped" },
  222: { target: "/cortacesped-electrico/cortadora-de-cesped-dibra-opiniones/", hubCategory: "cortacesped-electrico", cluster: "electrico", type: "transactional", primaryKeyword: "cortadora de césped dibra opiniones" },
  219: { target: "/cortacesped-electrico/cortadora-de-cesped-petri-opiniones/", hubCategory: "cortacesped-electrico", cluster: "electrico", type: "transactional", primaryKeyword: "cortadora de césped petri opiniones" },
  231: { target: "/cortacesped-bateria/precios-cortacesped-guia-compra/", hubCategory: "cortacesped-bateria", cluster: "bateria", type: "transactional", primaryKeyword: "precio cortacésped y guía de compra" },
  36: { target: "/cuidado-del-cesped/como-cortar-el-cesped-sin-maquina/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "cómo cortar el césped sin máquina" },
  46: { target: "/desbrozadoras-y-bordes/como-cortar-pasto-duro-y-alto/", hubCategory: "desbrozadoras-y-bordes", cluster: "desbrozadoras", type: "informational", primaryKeyword: "cómo cortar pasto duro y alto" },
  56: { target: "/cuidado-del-cesped/como-quitar-el-pasto-de-un-terreno/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "cómo quitar el pasto de un terreno" },
  62: { target: "/cuidado-del-cesped/como-cortar-el-cesped-por-primera-vez/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "cómo cortar el césped por primera vez" },
  65: { target: "/cuidado-del-cesped/como-cortar-el-cesped-correctamente/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "cómo cortar el césped correctamente" },
  77: { target: "/cuidado-del-cesped/altura-ideal-corte-cesped/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "altura ideal de corte del césped" },
  86: { target: "/cuidado-del-cesped/mejor-hora-para-cortar-el-cesped/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "mejor hora para cortar el césped" },
  92: { target: "/cortacesped-gasolina/mejores-marcas-cortacesped/", hubCategory: "cortacesped-gasolina", cluster: "gasolina", type: "transactional", primaryKeyword: "mejores marcas de cortacésped" },
  95: { target: "/cuidado-del-cesped/frecuencia-corte-cesped-crecimiento/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "cuándo cortar el césped para que no crezca rápido" },
  101: { target: "/cuidado-del-cesped/regar-cesped-antes-o-despues-de-cortar/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "regar el césped antes o después de cortar" },
  107: { target: "/cortacesped-electrico/consumo-electrico-cortacesped-watts/", hubCategory: "cortacesped-electrico", cluster: "electrico", type: "informational", primaryKeyword: "cuánto consume un cortacésped eléctrico" },
  122: { target: "/cuidado-del-cesped/cuanto-se-tarda-en-cortar-el-cesped/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "cuánto se tarda en cortar el césped" },
  125: { target: "/mantenimiento-y-motores/mezcla-gasolina-aceite-2-tiempos/", hubCategory: "mantenimiento-y-motores", cluster: "mantenimiento", type: "informational", primaryKeyword: "cuánto dura la mezcla de gasolina y aceite 2 tiempos" },
  131: { target: "/mantenimiento-y-motores/potencia-hp-cc-cortacesped/", hubCategory: "mantenimiento-y-motores", cluster: "mantenimiento", type: "informational", primaryKeyword: "cuántos hp tiene un cortacésped" },
  140: { target: "/mantenimiento-y-motores/como-guardar-cortacesped-invierno/", hubCategory: "mantenimiento-y-motores", cluster: "mantenimiento", type: "informational", primaryKeyword: "dónde y cómo guardar el cortacésped" },
  167: { target: "/tractores-y-manuales/cortacesped-manual-vs-electrico/", hubCategory: "tractores-y-manuales", cluster: "tractores-manuales", type: "transactional", primaryKeyword: "cortacésped manual o eléctrico" },
  173: { target: "/cuidado-del-cesped/que-hacer-con-el-cesped-cortado-mulching-compost/", hubCategory: "cuidado-del-cesped", cluster: "agronomia", type: "informational", primaryKeyword: "qué hacer con el césped recién cortado" },
};

const MERGE_MAP = {
  149: { target: KEEP_POSTS[146].target, reason: "Canibalización confirmada en GSC (63 imp) sobre aceite para podadora -> fusionado en ID 146" },
  134: { target: KEEP_POSTS[146].target, reason: "Duplicado sobre litros de aceite -> fusionado en ID 146" },
  216: { target: CHANGE_POSTS[212].target, reason: "Canibalización regional cortadora de pasto naftera -> fusionado en ID 212" },
  225: { target: CHANGE_POSTS[212].target, reason: "Canibalización regional cortadora de césped naftera -> fusionado en ID 212" },
  80: { target: CHANGE_POSTS[203].target, reason: "Solapamiento cortadora eléctrica más potente -> fusionado en ID 203" },
  170: { target: CHANGE_POSTS[203].target, reason: "Solapamiento podadora de pasto eléctrica -> fusionado en ID 203" },
  40: { target: CHANGE_POSTS[209].target, reason: "Solapamiento cortar pasto manual -> fusionado en ID 209" },
  59: { target: CHANGE_POSTS[231].target, reason: "Solapamiento qué máquina de cortar pasto comprar -> fusionado en ID 231" },
  83: { target: CHANGE_POSTS[231].target, reason: "Solapamiento cuál es la mejor cortadora -> fusionado en ID 231" },
  155: { target: CHANGE_POSTS[231].target, reason: "Solapamiento qué tener en cuenta al comprar cortacésped -> fusionado en ID 231" },
  158: { target: CHANGE_POSTS[231].target, reason: "Solapamiento qué es lo mejor para cortar el césped -> fusionado en ID 231" },
  43: { target: CHANGE_POSTS[36].target, reason: "Canibalización cortar pasto sin cortadora -> fusionado en ID 36" },
  53: { target: CHANGE_POSTS[36].target, reason: "Canibalización cortar pasto sin máquina -> fusionado en ID 36" },
  50: { target: CHANGE_POSTS[56].target, reason: "Solapamiento evitar que salga pasto -> fusionado en ID 56" },
  74: { target: CHANGE_POSTS[65].target, reason: "Sinónimo regional cómo se poda el césped -> fusionado en ID 65" },
  89: { target: CHANGE_POSTS[65].target, reason: "Duplicado mejor manera de cortar el césped -> fusionado en ID 65" },
  98: { target: CHANGE_POSTS[86].target, reason: "Intención complementaria cuándo no cortar el pasto -> fusionado en ID 86" },
  33: { target: CHANGE_POSTS[122].target, reason: "Intención complementaria cortar césped más rápido -> fusionado en ID 122" },
  128: { target: CHANGE_POSTS[131].target, reason: "Duplicado cuántos HP tiene que tener una máquina de cortar pasto -> fusionado en ID 131" },
  143: { target: CHANGE_POSTS[173].target, reason: "Solapamiento dónde tirar el césped cortado -> fusionado en ID 173" },
  195: { target: CHANGE_POSTS[173].target, reason: "Borrador duplicado de ID 173 (?p=195) -> 301 al destino final" },
};

const decisions = [];
const redirects = [];
const pruned410 = [];
const wpIdMap = {};
const verifyUrls = [];
const survivors = [];
const mergedInto = new Map();

for (const it of items) {
  let action = "";
  let expect = 410;
  let target = null;
  let reason = "";

  if (KEEP_PAGES[it.id]) {
    action = "keep_and_boost";
    expect = 200;
    target = KEEP_PAGES[it.id].target;
    reason = KEEP_PAGES[it.id].reason;
    wpIdMap[String(it.id)] = { status: 301, target };
  } else if (KEEP_POSTS[it.id]) {
    const cfg = KEEP_POSTS[it.id];
    action = "keep_and_boost";
    expect = 200;
    target = cfg.target;
    reason = cfg.reason;
    wpIdMap[String(it.id)] = { status: 301, target };
    const segs = target.replace(/^\/|\/$/g, "").split("/");
    survivors.push({
      id: it.id,
      action,
      oldPath: it.oldPath,
      path: target,
      urlCategory: segs[0],
      slug: segs[1],
      category: cfg.hubCategory,
      cluster: cfg.cluster,
      type: cfg.type,
      primaryKeyword: cfg.primaryKeyword,
      wpTitle: it.title,
      postDate: it.postDate,
      thumbnailUrl: attachments.get(it.thumbnailId) || null,
    });
  } else if (CHANGE_PAGES[it.id]) {
    action = "change_url_301";
    expect = 301;
    target = CHANGE_PAGES[it.id].target;
    reason = CHANGE_PAGES[it.id].reason;
    redirects.push({ source: it.oldPath, destination: target, reason });
    wpIdMap[String(it.id)] = { status: 301, target };
  } else if (CHANGE_POSTS[it.id]) {
    const cfg = CHANGE_POSTS[it.id];
    action = "change_url_301";
    expect = 301;
    target = cfg.target;
    reason = `Reubicado desde ${it.oldPath} a Silo limpio ${cfg.hubCategory} con 301 directo`;
    redirects.push({ source: it.oldPath, destination: target, reason });
    wpIdMap[String(it.id)] = { status: 301, target };
    const segs = target.replace(/^\/|\/$/g, "").split("/");
    survivors.push({
      id: it.id,
      action,
      oldPath: it.oldPath,
      path: target,
      urlCategory: segs[0],
      slug: segs[1],
      category: cfg.hubCategory,
      cluster: cfg.cluster,
      type: cfg.type,
      primaryKeyword: cfg.primaryKeyword,
      wpTitle: it.title,
      postDate: it.postDate,
      thumbnailUrl: attachments.get(it.thumbnailId) || null,
    });
  } else if (MERGE_MAP[it.id]) {
    const cfg = MERGE_MAP[it.id];
    action = "merge_301";
    expect = 301;
    target = cfg.target;
    reason = cfg.reason;
    if (it.status === "publish") {
      redirects.push({ source: it.oldPath, destination: target, reason });
    }
    wpIdMap[String(it.id)] = { status: 301, target };
    const list = mergedInto.get(target) || [];
    list.push({ id: it.id, oldPath: it.oldPath, title: it.title });
    mergedInto.set(target, list);
  } else {
    action = "delete_prune";
    expect = 410;
    target = null;
    reason =
      it.postType === "page"
        ? "Página privada residual de plugin Orbital (/cluster/) -> 410 Gone"
        : it.postDate >= "2025-05-01"
          ? "Clon programático doorway 2025-2026 con 0 clics y combinaciones absurdas -> 410 Gone"
          : "Artículo fuera de nicho, trivia sin intención o alucinación técnica de mayo 2024 -> 410 Gone";
    pruned410.push(it.oldPath);
    wpIdMap[String(it.id)] = { status: 410 };
  }

  decisions.push({
    id: it.id,
    postType: it.postType,
    status: it.status,
    postDate: it.postDate,
    oldPath: it.oldPath,
    title: it.title,
    action,
    httpStatus: expect,
    target,
    reason,
  });

  if (it.status === "publish") {
    verifyUrls.push({
      id: it.id,
      path: it.oldPath,
      action,
      expect,
      target,
    });
  }
}

// Attach mergedFrom metadata to each survivor
for (const s of survivors) {
  s.mergedFrom = mergedInto.get(s.path) || [];
}

// Legacy category / WP system archive checks
const legacyExtraChecks = [
  { path: "/curiosidades/", action: "legacy_archive_301", expect: 301, target: "/mantenimiento-y-motores/" },
  { path: "/category/curiosidades/", action: "legacy_archive_301", expect: 301, target: "/mantenimiento-y-motores/" },
  { path: "/resenas/", action: "legacy_archive_301", expect: 301, target: "/cortacesped-gasolina/" },
  { path: "/category/resenas/", action: "legacy_archive_301", expect: 301, target: "/cortacesped-gasolina/" },
  { path: "/mejores-marcas/", action: "legacy_archive_301", expect: 301, target: "/cortacesped-bateria/" },
  { path: "/blog/", action: "legacy_archive_301", expect: 301, target: "/" },
  { path: "/blog/nosotros/", action: "legacy_archive_301", expect: 301, target: "/sobre-nosotros/" },
  { path: "/cluster/", action: "delete_prune", expect: 410, target: null },
];
verifyUrls.push(...legacyExtraChecks);

const summary = {
  generatedAt: new Date().toISOString(),
  totalXmlPostAndPageItems: items.length,
  publishedUrls: decisions.filter((d) => d.status === "publish").length,
  countsPublished: {
    keep_and_boost: decisions.filter((d) => d.status === "publish" && d.action === "keep_and_boost").length,
    change_url_301: decisions.filter((d) => d.status === "publish" && d.action === "change_url_301").length,
    merge_301: decisions.filter((d) => d.status === "publish" && d.action === "merge_301").length,
    delete_prune: decisions.filter((d) => d.status === "publish" && d.action === "delete_prune").length,
  },
  survivingArticlesCount: survivors.length,
  redirectsCount: redirects.length,
  pruned410Count: pruned410.length,
};

fs.writeFileSync(path.join(DATA_DIR, "wp-migration-decisions.json"), JSON.stringify({ summary, decisions }, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "redirects.json"), JSON.stringify(redirects, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "pruned-410.json"), JSON.stringify([...new Set(pruned410)], null, 2));
fs.writeFileSync(path.join(DATA_DIR, "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "wp-migrated-urls.json"), JSON.stringify({ summary, urls: verifyUrls }, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "wp-survivors-raw.json"), JSON.stringify(survivors, null, 2));

console.log("WP XML parse OK:", JSON.stringify(summary, null, 2));
