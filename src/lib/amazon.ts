export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "US" | "ES";

export interface ProductRecommendation {
  name: string;
  badge?: string;
  asinUS?: string;
  asinES?: string;
  queryES?: string;
  queryUS?: string;
  query?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
  ctaLabel?: string;
}

/**
 * Construye el enlace oficial de Amazon Afiliados según región:
 * - USA y Latinoamérica (US): amazon.com con tag=charlielingan-20 (~87% del tráfico real GSC/AdSense)
 * - España y Europa (ES): amazon.es con tag=charlielingan-21 (~12% del tráfico real GSC/AdSense)
 */
export function buildAmazonUrl(
  product: Pick<ProductRecommendation, "asinES" | "asinUS" | "queryES" | "queryUS" | "query" | "name">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES || product.query || product.name || "cortacesped");
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS || product.query || product.name || "lawn mower");
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detecta la tienda óptima del usuario según zona horaria e idioma del navegador.
 * Default SSR = "US" (amazon.com / charlielingan-20) porque EE. UU. Hispano + México + Latam
 * concentran ~87% de las impresiones de GSC y ~85% de los ingresos de AdSense del dominio.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}
