import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ProductRecommendation } from "./amazon";

export interface CategoryHub {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  cluster: string;
  icon: string;
  legacyWp: boolean;
}

export interface ArticleImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleIndexEntry {
  path: string;
  slug: string;
  urlCategory: string;
  category: string;
  cluster: string;
  source: "wp" | "new";
  type: "transactional" | "informational";
  title: string;
  seoTitle: string;
  excerpt: string;
  image: ArticleImage | null;
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  datePublished: string;
  dateModified: string;
  words: number;
  readingMinutes: number;
  primaryKeyword: string;
  requiresImage?: boolean;
  file: string;
}

export interface ArticleDocument extends ArticleIndexEntry {
  metaDescription: string;
  quickAnswer: string;
  keyPoints: string[];
  html: string;
  toc: { id: string; text: string }[];
  comparison?: {
    columns: string[];
    rows: string[][];
  } | null;
  products: ProductRecommendation[];
  faqs: { q: string; a: string }[];
  mergedFrom?: { id?: number; oldPath: string; title: string }[];
}

const ROOT = process.cwd();

let cachedCategories: CategoryHub[] | null = null;
let cachedIndex: ArticleIndexEntry[] | null = null;
let cachedByPath: Map<string, ArticleIndexEntry> | null = null;
let cachedRelated: Record<string, string[]> | null = null;

function readJsonSafe<T>(rel: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Motor de Bóveda ISR (modelo fuxion.site, costo $0 en Vercel con revalidate = 86400).
 * - Artículos "indexed" (100% de los 30 WP depurados + 20% Ola Inicial = 320 nuevos) siempre activos.
 * - Artículos "vault" (80% = 1,280 nuevos) se liberan automáticamente al llegar releaseAt,
 *   salvo pausa manual mediante VAULT_DRIP_DISABLED="true" o VAULT_PAUSE_UNTIL="YYYY-MM-DD".
 */
export function isArticlePublished(
  article: Pick<ArticleIndexEntry, "seoStatus" | "releaseAt">,
  now: Date = new Date()
): boolean {
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const todayIso = getTodayIso(now);
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

export function getCategories(): CategoryHub[] {
  if (!cachedCategories) {
    cachedCategories = readJsonSafe<CategoryHub[]>("data/categories.json", []);
  }
  return cachedCategories;
}

export function getCategory(slug: string): CategoryHub | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllIndexRaw(): ArticleIndexEntry[] {
  if (!cachedIndex) {
    cachedIndex = readJsonSafe<ArticleIndexEntry[]>("data/articles-index.json", []);
  }
  return cachedIndex;
}

function getByPathMap(): Map<string, ArticleIndexEntry> {
  if (!cachedByPath) {
    cachedByPath = new Map(getAllIndexRaw().map((a) => [a.path, a]));
  }
  return cachedByPath;
}

export function getPublishedArticles(now: Date = new Date()): ArticleIndexEntry[] {
  return getAllIndexRaw().filter((a) => isArticlePublished(a, now));
}

export function getPublishedByCategory(catSlug: string, now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now).filter((a) => a.category === catSlug);
}

export function getPublishedWithImage(now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now).filter((a) => a.image && a.image.src);
}

export function getFeaturedVisualGallery(now: Date = new Date()): ArticleIndexEntry[] {
  const published = getPublishedArticles(now);
  // Prioriza los 20 transaccionales nuevos con fotografía IA .webp < 100 KB (requiresImage: true)
  const aiFeatured = published.filter(
    (a) => a.source === "new" && a.type === "transactional" && a.requiresImage && a.image?.src
  );
  if (aiFeatured.length >= 20) return aiFeatured.slice(0, 20);
  const wpExtras = published.filter((a) => a.source === "wp" && a.image?.src);
  return [...aiFeatured, ...wpExtras].slice(0, 20);
}

export function getArticleByRoute(urlCategory: string, slug: string): ArticleDocument | null {
  const fullPath = `/${urlCategory}/${slug}/`;
  const entry = getByPathMap().get(fullPath);
  if (!entry) return null;
  const fullFile = path.join(ROOT, entry.file);
  if (!fs.existsSync(fullFile)) return null;
  const doc = JSON.parse(fs.readFileSync(fullFile, "utf8")) as ArticleDocument;
  return { ...entry, ...doc };
}

export function getRelatedArticles(articlePath: string, now: Date = new Date()): ArticleIndexEntry[] {
  if (!cachedRelated) {
    cachedRelated = readJsonSafe<Record<string, string[]>>("data/related.json", {});
  }
  const map = getByPathMap();
  const relPaths = cachedRelated[articlePath] || [];
  const out: ArticleIndexEntry[] = [];
  for (const p of relPaths) {
    const a = map.get(p);
    if (a && isArticlePublished(a, now)) {
      out.push(a);
    }
    if (out.length >= 6) break;
  }
  return out;
}

export function getSearchPayload(now: Date = new Date()) {
  return getPublishedArticles(now).map((a) => ({
    t: a.title,
    p: a.path,
    c: a.category,
    y: a.type,
    k: a.primaryKeyword,
  }));
}
