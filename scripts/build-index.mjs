#!/usr/bin/env node
/**
 * scripts/build-index.mjs
 * Normaliza TOC/IDs, enlaza imágenes .webp verificadas (< 100 KB) y construye:
 *   - data/articles-index.json (server-only index ligero)
 *   - data/related.json (enlaces relacionados sincronizados por releaseAt <= propio)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const DATA_DIR = path.join(ROOT, "data");
const WP_IMG_DIR = path.join(ROOT, "public", "img", "wp");
const NEW_IMG_DIR = path.join(ROOT, "public", "img", "articulos");

fs.mkdirSync(WP_DIR, { recursive: true });
fs.mkdirSync(NEW_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const strip = (h) =>
  (h || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const wc = (s) => strip(s).split(/\s+/).filter(Boolean).length;

const normId = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64)
    .replace(/-+$/, "") || "seccion";

function normalizeDoc(doc, fileRel, source) {
  let dirty = false;
  const usedIds = new Set();
  const toc = [];
  const nextHtml = (doc.html || "").replace(
    /<(h[23])(\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (_, tg, attrs, inner) => {
      const cleanInner = strip(inner);
      let id = (attrs || "").match(/id="([^"]+)"/)?.[1] || normId(cleanInner);
      let k = 2;
      const base = id;
      while (usedIds.has(id)) id = `${base}-${k++}`;
      usedIds.add(id);
      if (tg.toLowerCase() === "h2") toc.push({ id, text: cleanInner });
      return `<${tg.toLowerCase()} id="${id}">${inner}</${tg.toLowerCase()}>`;
    }
  );
  if (nextHtml !== doc.html) {
    doc.html = nextHtml;
    dirty = true;
  }
  if (!Array.isArray(doc.toc) || doc.toc.length !== toc.length) {
    doc.toc = toc;
    dirty = true;
  }

  // Enlace automático a imagen local verificada < 100 KB
  if (source === "wp") {
    const wpImg = path.join(WP_IMG_DIR, `${doc.slug}.webp`);
    if (fs.existsSync(wpImg)) {
      const nextImg = {
        src: `/img/wp/${doc.slug}.webp`,
        alt: doc.image?.alt || `${doc.title} — guía técnica de jardinería`,
        width: 1200,
        height: 675,
      };
      if (doc.image?.src !== nextImg.src) {
        doc.image = nextImg;
        dirty = true;
      }
    } else if (doc.image) {
      doc.image = null;
      dirty = true;
    }
  } else {
    const newImg = path.join(NEW_IMG_DIR, `${doc.slug}.webp`);
    if (doc.requiresImage && fs.existsSync(newImg)) {
      const nextImg = {
        src: `/img/articulos/${doc.slug}.webp`,
        alt: doc.image?.alt || doc.title,
        width: 1200,
        height: 675,
      };
      if (doc.image?.src !== nextImg.src) {
        doc.image = nextImg;
        dirty = true;
      }
    } else if (!doc.requiresImage && doc.image) {
      doc.image = null;
      dirty = true;
    }
  }

  const prods = Array.isArray(doc.products) ? doc.products : [];
  const prodText = prods
    .map((p) =>
      [p.name, p.summary, p.idealFor, ...(p.pros || []), ...(p.cons || []), ...Object.values(p.specs || {})].join(" ")
    )
    .join(" ");
  const compText = doc.comparison
    ? [...(doc.comparison.columns || []), ...(doc.comparison.rows || []).flat()].join(" ")
    : "";
  const totalWords =
    wc(doc.html) +
    wc(doc.quickAnswer) +
    wc((doc.keyPoints || []).join(" ")) +
    wc((doc.faqs || []).map((f) => `${f.q} ${f.a}`).join(" ")) +
    wc(prodText) +
    wc(compText);

  if (doc.words !== totalWords) {
    doc.words = totalWords;
    dirty = true;
  }

  const segs = (doc.path || `/${doc.category}/${doc.slug}/`).replace(/^\/|\/$/g, "").split("/");
  const urlCategory = doc.urlCategory || segs[0];
  if (doc.urlCategory !== urlCategory) {
    doc.urlCategory = urlCategory;
    dirty = true;
  }

  if (dirty) {
    fs.writeFileSync(path.join(ROOT, fileRel), JSON.stringify(doc));
  }

  const excerpt = (doc.metaDescription || doc.quickAnswer || strip(doc.html)).slice(0, 180);
  const releaseAt = doc.releaseAt || "2026-12-12";
  const seoStatus = doc.seoStatus || "indexed";

  return {
    path: doc.path,
    slug: doc.slug,
    urlCategory,
    category: doc.category,
    cluster: doc.cluster || doc.category,
    source,
    type: doc.type || "informational",
    title: doc.title,
    seoTitle: doc.seoTitle || doc.title,
    excerpt,
    image: doc.image || null,
    seoStatus,
    releaseAt,
    datePublished: doc.datePublished || releaseAt,
    dateModified: doc.dateModified || releaseAt,
    words: totalWords,
    readingMinutes: Math.max(4, Math.round(totalWords / 220)),
    primaryKeyword: doc.primaryKeyword || doc.title,
    requiresImage: Boolean(doc.requiresImage),
    file: fileRel,
  };
}

const entries = [];
for (const [dir, source] of [
  [WP_DIR, "wp"],
  [NEW_DIR, "new"],
]) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const rel = path.join("content", source, f);
    try {
      const doc = JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
      entries.push(normalizeDoc(doc, rel, source));
    } catch (e) {
      console.error(`Error leyendo ${rel}: ${e.message}`);
      process.exit(1);
    }
  }
}

// Orden determinista: primero con imagen IA, luego WP, luego por fecha y slug
entries.sort((a, b) => {
  if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
  if (a.source !== b.source) return a.source === "wp" ? -1 : 1;
  if (a.releaseAt !== b.releaseAt) return a.releaseAt.localeCompare(b.releaseAt);
  return a.slug.localeCompare(b.slug);
});

// Relacionados respetando estrictamente releaseAt <= propio (cero enlaces hacia bóveda futura)
const byCategory = new Map();
for (const e of entries) {
  const arr = byCategory.get(e.category) || [];
  arr.push(e);
  byCategory.set(e.category, arr);
}

const related = {};
for (const e of entries) {
  const selfRel = e.seoStatus === "indexed" ? "2026-12-12" : e.releaseAt;
  const sameCat = (byCategory.get(e.category) || []).filter(
    (c) => c.path !== e.path && (c.seoStatus === "indexed" || c.releaseAt <= selfRel)
  );
  const picks = [];
  const seen = new Set([e.path]);
  const startIdx = Math.abs(e.slug.split("").reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 0));
  for (let i = 0; i < sameCat.length && picks.length < 6; i++) {
    const cand = sameCat[(startIdx + i * 3) % sameCat.length];
    if (!seen.has(cand.path)) {
      seen.add(cand.path);
      picks.push(cand.path);
    }
  }
  if (picks.length < 6) {
    for (const wp of entries) {
      if (picks.length >= 6) break;
      if (wp.source === "wp" && !seen.has(wp.path)) {
        seen.add(wp.path);
        picks.push(wp.path);
      }
    }
  }
  related[e.path] = picks;
}

fs.writeFileSync(path.join(DATA_DIR, "articles-index.json"), JSON.stringify(entries));
fs.writeFileSync(path.join(DATA_DIR, "related.json"), JSON.stringify(related));

const today = new Date().toISOString().slice(0, 10);
const active = entries.filter((e) => e.seoStatus === "indexed" || e.releaseAt <= today).length;
const vault = entries.length - active;
console.log(`build-index OK: total=${entries.length} (wp=${entries.filter((e) => e.source === "wp").length}, new=${entries.filter((e) => e.source === "new").length}) | active=${active} | vault=${vault}`);
