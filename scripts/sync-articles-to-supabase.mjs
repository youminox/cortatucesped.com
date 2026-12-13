#!/usr/bin/env node
/**
 * scripts/sync-articles-to-supabase.mjs
 * Genera un SQL batch upsert (o sube vía SUPABASE_SERVICE_ROLE_KEY si existe) de los artículos
 * publicados hacia public.cortatucesped_articles para el asistente de chat IA.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const CATS_PATH = path.join(ROOT, "data", "categories.json");
const OUT_SQL = path.join(ROOT, "scripts", ".cache", "sync-articles.sql");
fs.mkdirSync(path.dirname(OUT_SQL), { recursive: true });

const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
const cats = new Map(JSON.parse(fs.readFileSync(CATS_PATH, "utf8")).map((c) => [c.slug, c.name]));
const today = new Date().toISOString().slice(0, 10);

const active = index.filter((a) => a.seoStatus === "indexed" || a.releaseAt <= today);

const esc = (s) => `'${String(s || "").replace(/'/g, "''")}'`;

const rows = active.map((a) => {
  const catName = cats.get(a.category) || a.category;
  const searchText = `${a.primaryKeyword} ${a.cluster} ${a.excerpt}`.slice(0, 500);
  return `(${esc(a.slug)}, ${esc(a.title)}, ${esc(a.category)}, ${esc(catName)}, ${esc(a.path)}, ${esc(a.excerpt)}, ${a.image?.src ? esc(a.image.src) : "NULL"}, ${esc(`${a.readingMinutes} min`)}, ${esc(searchText)}, true, now())`;
});

const sql = `INSERT INTO public.cortatucesped_articles (slug, title, category, category_name, path, excerpt, featured_image, read_time, search_text, active, updated_at)
VALUES
${rows.join(",\n")}
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  category_name = EXCLUDED.category_name,
  path = EXCLUDED.path,
  excerpt = EXCLUDED.excerpt,
  featured_image = EXCLUDED.featured_image,
  read_time = EXCLUDED.read_time,
  search_text = EXCLUDED.search_text,
  active = EXCLUDED.active,
  updated_at = now();
`;

fs.writeFileSync(OUT_SQL, sql, "utf8");
console.log(`Generado SQL de sincronización para ${active.length} artículos activos en ${OUT_SQL}`);
