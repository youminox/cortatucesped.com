import { AMAZON_TAG_ES, AMAZON_TAG_US, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const LIVE_CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_CACHE_TTL_MS = 2 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5500;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  action?: string;
  country: AmazonStoreRegion;
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  country: AmazonStoreRegion;
  partner_tag: string;
  asin: string;
  live: boolean;
  reason?: string;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const bundleInflight = new Map<string, Promise<AmazonBundleResponse>>();

const variationsCache = new Map<string, CacheEntry<AmazonVariationsResponse>>();
const variationsInflight = new Map<string, Promise<AmazonVariationsResponse>>();

function normalizeAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  const cleaned = asins
    .map((a) => String(a || "").trim().toUpperCase())
    .filter((a) => ASIN_RE.test(a));
  return Array.from(new Set(cleaned)).slice(0, 10);
}

function normalizeQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  const cleaned = queries
    .map((q) => String(q || "").trim())
    .filter(Boolean);
  return Array.from(new Set(cleaned)).slice(0, 6);
}

function normalizeVariationAsin(asin?: string): string | undefined {
  const clean = String(asin || "").trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : undefined;
}

function emptyBundle(country: AmazonStoreRegion, partnerTag: string, reason?: string): AmazonBundleResponse {
  return {
    ok: false,
    action: "bundle",
    country,
    partner_tag: partnerTag,
    live: false,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

/**
 * Cliente deduplicado con caché en memoria hacia `amazon-products` (action: "bundle").
 * Soporta GetItems (`asins`), hasta 6 SearchItems (`search_queries`) y GetVariations (`variation_asin`).
 */
export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: AmazonStoreRegion = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || (country === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US);
  const asins = normalizeAsins(req.asins);
  const searchQueries = normalizeQueries(req.searchQueries);
  const variationAsin = normalizeVariationAsin(req.variationAsin);

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return emptyBundle(country, partnerTag, "empty_request");
  }

  const cacheKey = JSON.stringify({
    c: country,
    t: partnerTag,
    a: [...asins].sort(),
    q: searchQueries,
    v: variationAsin || "",
  });

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const inflight = bundleInflight.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const promise = (async (): Promise<AmazonBundleResponse> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const payload: Record<string, unknown> = {
        action: "bundle",
        country,
        partner_tag: partnerTag,
      };
      if (asins.length > 0) payload.asins = asins;
      if (searchQueries.length > 0) payload.search_queries = searchQueries;
      if (variationAsin) payload.variation_asin = variationAsin;

      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const fb = emptyBundle(country, partnerTag, `http_${res.status}`);
        bundleCache.set(cacheKey, { expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS, data: fb });
        return fb;
      }

      const json = (await res.json().catch(() => null)) as Partial<AmazonBundleResponse> | null;
      if (!json || typeof json !== "object") {
        const fb = emptyBundle(country, partnerTag, "invalid_json");
        bundleCache.set(cacheKey, { expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS, data: fb });
        return fb;
      }

      const normalized: AmazonBundleResponse = {
        ok: Boolean(json.ok),
        action: json.action || "bundle",
        country,
        partner_tag: json.partner_tag || partnerTag,
        live: Boolean(json.live),
        reason: json.reason,
        items: json.items && typeof json.items === "object" ? json.items : {},
        searches: json.searches && typeof json.searches === "object" ? json.searches : {},
        dimensions: Array.isArray(json.dimensions) ? json.dimensions : [],
        variations: Array.isArray(json.variations) ? json.variations : [],
      };

      const ttl = normalized.live ? LIVE_CACHE_TTL_MS : FALLBACK_CACHE_TTL_MS;
      bundleCache.set(cacheKey, { expiresAt: Date.now() + ttl, data: normalized });
      return normalized;
    } catch {
      const fb = emptyBundle(country, partnerTag, "network_error");
      bundleCache.set(cacheKey, { expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS, data: fb });
      return fb;
    } finally {
      clearTimeout(timer);
      bundleInflight.delete(cacheKey);
    }
  })();

  bundleInflight.set(cacheKey, promise);
  return promise;
}

/**
 * Consulta deduplicada de variaciones (`GetVariations`) para un ASIN concreto (ej. anchos de corte / baterías).
 */
export async function fetchAmazonVariations(
  asin: string,
  country: AmazonStoreRegion = "ES",
  partnerTag?: string
): Promise<AmazonVariationsResponse> {
  const cleanAsin = normalizeVariationAsin(asin);
  const tag = partnerTag || (country === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US);
  if (!cleanAsin) {
    return {
      ok: false,
      country,
      partner_tag: tag,
      asin: "",
      live: false,
      reason: "invalid_asin",
      dimensions: [],
      variations: [],
    };
  }

  const cacheKey = `${country}:${tag}:${cleanAsin}`;
  const now = Date.now();
  const cached = variationsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const inflight = variationsInflight.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country,
          partner_tag: tag,
          asin: cleanAsin,
        }),
        signal: controller.signal,
      });

      const json = (await res.json().catch(() => null)) as Partial<AmazonVariationsResponse> | null;
      const normalized: AmazonVariationsResponse = {
        ok: Boolean(res.ok && json?.ok),
        country,
        partner_tag: json?.partner_tag || tag,
        asin: cleanAsin,
        live: Boolean(res.ok && json?.live),
        reason: json?.reason,
        dimensions: Array.isArray(json?.dimensions) ? json.dimensions : [],
        variations: Array.isArray(json?.variations) ? json.variations : [],
      };

      const ttl = normalized.live ? LIVE_CACHE_TTL_MS : FALLBACK_CACHE_TTL_MS;
      variationsCache.set(cacheKey, { expiresAt: Date.now() + ttl, data: normalized });
      return normalized;
    } catch {
      const fb: AmazonVariationsResponse = {
        ok: false,
        country,
        partner_tag: tag,
        asin: cleanAsin,
        live: false,
        reason: "network_error",
        dimensions: [],
        variations: [],
      };
      variationsCache.set(cacheKey, { expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS, data: fb });
      return fb;
    } finally {
      clearTimeout(timer);
      variationsInflight.delete(cacheKey);
    }
  })();

  variationsInflight.set(cacheKey, promise);
  return promise;
}

export function formatAmazonTimestampEs(iso?: string | null): string {
  if (!iso) return "";
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(dt);
  } catch {
    return "";
  }
}
