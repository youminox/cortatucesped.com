"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
  type ProductRecommendation,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonTimestampEs,
  type AmazonBundleResponse,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";

export type AmazonAffiliateBoxVariant = "default" | "showcase" | "verdict" | "vs" | "compact";

export interface AmazonAffiliateBoxProps {
  products: ProductRecommendation[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
  variant?: AmazonAffiliateBoxVariant;
  showVariations?: boolean;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;

function getProductSearchQuery(prod: ProductRecommendation): string {
  return (prod.queryES || prod.query || prod.name || "").trim();
}

function getCleanAsinEs(prod: ProductRecommendation): string | null {
  const asin = String(prod.asinES || "").trim().toUpperCase();
  return ASIN_RE.test(asin) ? asin : null;
}

export default function AmazonAffiliateBox({
  products,
  title = "Modelos y repuestos recomendados en Amazon",
  subtitle,
  compact = false,
  variant = "default",
  showVariations = true,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [extraVariations, setExtraVariations] = useState<{
    parentAsin: string;
    dimensions: string[];
    variations: AmazonLiveVariation[];
  } | null>(null);
  const [extraAlternatives, setExtraAlternatives] = useState<Record<string, AmazonLiveItem[]>>({});
  const [selectedVariations, setSelectedVariations] = useState<Record<number, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const effectiveCompact = compact || variant === "compact";
  const allowTableToggle =
    variant === "showcase" ||
    variant === "verdict" ||
    variant === "vs" ||
    (products && products.length > 1);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const requestKey = useMemo(() => {
    if (!products || products.length === 0) return "";
    return JSON.stringify(
      products.map((p) => ({
        a: getCleanAsinEs(p) || "",
        q: getProductSearchQuery(p),
      }))
    );
  }, [products]);

  // Carga en vivo desde Amazon Creators API ES (solo cuando region === "ES")
  useEffect(() => {
    if (region !== "ES" || !products || products.length === 0) return;

    let cancelled = false;
    const asins: string[] = [];
    const searchQueries: string[] = [];
    let firstStaticAsin: string | undefined;

    for (const prod of products) {
      const asin = getCleanAsinEs(prod);
      if (asin) {
        asins.push(asin);
        if (!firstStaticAsin) firstStaticAsin = asin;
      } else {
        const q = getProductSearchQuery(prod);
        if (q && searchQueries.length < 6) {
          searchQueries.push(q);
        }
      }
    }

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: showVariations ? firstStaticAsin : undefined,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);

      // Si algún producto con ASIN directo está sin stock, buscar alternativas en stock por SearchItems
      const oosQueries: string[] = [];
      for (const prod of products) {
        const asin = getCleanAsinEs(prod);
        if (!asin) continue;
        const item = res.items?.[asin];
        if (item?.is_out_of_stock) {
          const q = getProductSearchQuery(prod);
          if (q && !res.searches?.[q] && oosQueries.length < 6) {
            oosQueries.push(q);
          }
        }
      }
      if (oosQueries.length > 0) {
        fetchAmazonBundle({
          searchQueries: oosQueries,
          country: "ES",
          partnerTag: AMAZON_TAG_ES,
        }).then((altRes) => {
          if (cancelled) return;
          if (altRes.live && altRes.searches) {
            setExtraAlternatives((prev) => ({ ...prev, ...altRes.searches }));
          }
        });
      }

      // Si no había ASIN estático pero SearchItems resolvió un producto en vivo, consultar GetVariations
      if (showVariations && !firstStaticAsin && res.live) {
        let firstLiveAsin: string | null = null;
        for (const prod of products) {
          const q = getProductSearchQuery(prod);
          const hit = res.searches?.[q]?.[0];
          if (hit?.asin && ASIN_RE.test(hit.asin)) {
            firstLiveAsin = hit.asin;
            break;
          }
        }
        if (firstLiveAsin) {
          fetchAmazonVariations(firstLiveAsin, "ES", AMAZON_TAG_ES).then((vRes) => {
            if (cancelled) return;
            if (vRes.live && vRes.variations.length > 1) {
              setExtraVariations({
                parentAsin: firstLiveAsin as string,
                dimensions: vRes.dimensions,
                variations: vRes.variations,
              });
            }
          });
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, requestKey, showVariations, products]);

  if (!products || products.length === 0) return null;

  const isLiveES = region === "ES" && Boolean(bundle?.live);

  // Determina el ASIN principal al que pertenecen las variaciones
  const staticVariationAsin = products.map(getCleanAsinEs).find(Boolean) || null;
  const activeVariationsParentAsin = staticVariationAsin || extraVariations?.parentAsin || null;
  const activeVariationsList: AmazonLiveVariation[] =
    isLiveES && bundle?.variations && bundle.variations.length > 1
      ? bundle.variations
      : isLiveES && extraVariations && extraVariations.variations.length > 1
        ? extraVariations.variations
        : [];
  const activeVariationDimensions: string[] =
    isLiveES && bundle?.dimensions && bundle.dimensions.length > 0
      ? bundle.dimensions
      : isLiveES && extraVariations?.dimensions
        ? extraVariations.dimensions
        : [];

  // Pre-resuelve cada producto con su item en vivo (solo ES) y alternativas en stock
  const resolvedRows = products.map((prod, idx) => {
    const asinES = getCleanAsinEs(prod);
    const queryES = getProductSearchQuery(prod);

    let liveItem: AmazonLiveItem | null = null;
    if (isLiveES && bundle) {
      if (asinES && bundle.items?.[asinES]) {
        liveItem = bundle.items[asinES];
      } else if (queryES && Array.isArray(bundle.searches?.[queryES]) && bundle.searches[queryES].length > 0) {
        liveItem = bundle.searches[queryES][0];
      }
    }

    const matchesVariations =
      activeVariationsList.length > 1 &&
      Boolean(
        activeVariationsParentAsin &&
          (asinES === activeVariationsParentAsin || liveItem?.asin === activeVariationsParentAsin)
      );

    const selectedVarAsin = selectedVariations[idx];
    const selectedVar: AmazonLiveVariation | null = matchesVariations
      ? activeVariationsList.find((v) => v.asin === selectedVarAsin) || null
      : null;

    const activeImageUrl = isLiveES
      ? selectedVar?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
      : null;

    const activePriceDisplay = isLiveES
      ? selectedVar?.price_display ?? liveItem?.price_display ?? null
      : null;

    const activeListPriceDisplay = isLiveES
      ? selectedVar?.list_price_display ?? liveItem?.list_price_display ?? null
      : null;

    const activeSavingsPct = isLiveES
      ? selectedVar?.savings_percentage ?? liveItem?.savings_percentage ?? null
      : null;

    const activeOutOfStock = isLiveES
      ? Boolean(selectedVar ? selectedVar.is_out_of_stock : liveItem?.is_out_of_stock)
      : false;

    const activeInStock = isLiveES
      ? !activeOutOfStock && Boolean(selectedVar ? selectedVar.in_stock : liveItem?.in_stock)
      : false;

    const activeUrl =
      isLiveES && selectedVar?.detail_page_url
        ? selectedVar.detail_page_url
        : isLiveES && liveItem?.detail_page_url
          ? liveItem.detail_page_url
          : buildAmazonUrl(prod, region);

    // Alternativas en stock vía SearchItems si el producto principal está agotado
    const searchPool = [
      ...(queryES && bundle?.searches?.[queryES] ? bundle.searches[queryES] : []),
      ...(queryES && extraAlternatives[queryES] ? extraAlternatives[queryES] : []),
    ];
    const seenAlt = new Set<string>();
    const inStockAlternatives: AmazonLiveItem[] = activeOutOfStock
      ? searchPool
          .filter((alt) => {
            if (!alt.asin || alt.asin === liveItem?.asin || seenAlt.has(alt.asin)) return false;
            if (alt.is_out_of_stock || !alt.in_stock) return false;
            seenAlt.add(alt.asin);
            return true;
          })
          .slice(0, 2)
      : [];

    return {
      prod,
      idx,
      liveItem,
      matchesVariations,
      selectedVar,
      activeImageUrl,
      activePriceDisplay,
      activeListPriceDisplay,
      activeSavingsPct,
      activeOutOfStock,
      activeInStock,
      activeUrl,
      inStockAlternatives,
    };
  });

  // Último timestamp fetched_at para el pie legal de Amazon.es
  const latestFetchedAt = resolvedRows
    .map((r) => r.liveItem?.fetched_at)
    .filter((v): v is string => Boolean(v))
    .sort()
    .pop();
  const hasAnyLivePrice = resolvedRows.some((r) => Boolean(r.activePriceDisplay));
  const formattedFetchedAt = formatAmazonTimestampEs(latestFetchedAt);

  const gridClasses =
    variant === "showcase"
      ? products.length >= 3
        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 md:grid-cols-2"
      : variant === "vs"
        ? "grid-cols-1 md:grid-cols-2"
        : effectiveCompact
          ? "grid-cols-1 md:grid-cols-2"
          : "grid-cols-1";

  const markBroken = (imgKey: string) => {
    setBrokenImages((prev) => (prev[imgKey] ? prev : { ...prev, [imgKey]: true }));
  };

  return (
    <section
      aria-label={title}
      className="my-8 rounded-2xl border border-[#dbe7dd] bg-[#f7faf6] p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#166534]">
            {variant === "showcase"
              ? "Escaparate Técnico Verificado"
              : variant === "verdict"
                ? "Veredicto de Compra Recomendado"
                : variant === "vs"
                  ? "Comparativa Cara a Cara"
                  : "Selección Técnica Verificada"}
          </p>
          <h2 className="mt-0.5 text-xl font-extrabold text-[#07190f] sm:text-2xl">{title}</h2>
          {subtitle && (
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4b5d52] sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowTableToggle && (
            <div
              className="inline-flex rounded-full border border-[#cde0d0] bg-white p-1 text-xs font-semibold"
              role="group"
              aria-label="Cambiar vista entre tarjetas y tabla comparativa"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                aria-pressed={viewMode === "cards"}
                className={`rounded-full px-3 py-1 transition ${
                  viewMode === "cards"
                    ? "bg-[#166534] text-white shadow-sm"
                    : "text-[#4b5d52] hover:text-[#07190f]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-pressed={viewMode === "table"}
                className={`rounded-full px-3 py-1 transition ${
                  viewMode === "table"
                    ? "bg-[#166534] text-white shadow-sm"
                    : "text-[#4b5d52] hover:text-[#07190f]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}

          <div
            className="inline-flex rounded-full border border-[#cde0d0] bg-white p-1 text-xs font-semibold"
            role="group"
            aria-label="Seleccionar tienda de Amazon"
          >
            <button
              type="button"
              onClick={() => setRegion("US")}
              aria-pressed={region === "US"}
              className={`rounded-full px-3 py-1 transition ${
                region === "US"
                  ? "bg-[#14432a] text-white shadow-sm"
                  : "text-[#4b5d52] hover:text-[#07190f]"
              }`}
            >
              🇺🇸🌎 Amazon.com
            </button>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              aria-pressed={region === "ES"}
              className={`rounded-full px-3 py-1 transition ${
                region === "ES"
                  ? "bg-[#14432a] text-white shadow-sm"
                  : "text-[#4b5d52] hover:text-[#07190f]"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" && allowTableToggle ? (
        <div className="overflow-x-auto rounded-xl border border-[#dbe7dd] bg-white shadow-xs">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-[#0d2b1b] text-white">
              <tr>
                <th className="px-3.5 py-3 font-bold">Modelo</th>
                <th className="px-3.5 py-3 font-bold">Especificaciones clave</th>
                <th className="px-3.5 py-3 font-bold">Ideal para</th>
                <th className="px-3.5 py-3 font-bold whitespace-nowrap">
                  {region === "ES" ? "Amazon.es" : "Amazon.com"}
                </th>
              </tr>
            </thead>
            <tbody>
              {resolvedRows.map((row) => {
                const specsEntries = Object.entries(row.prod.specs || {}).slice(0, 3);
                const imgKey = `tbl-${row.idx}-${row.activeImageUrl || "none"}`;
                const showImg = Boolean(row.activeImageUrl && !brokenImages[imgKey]);
                return (
                  <tr
                    key={`row-${row.prod.name}-${row.idx}`}
                    className={row.idx % 2 === 0 ? "bg-white" : "bg-[#f7faf6]"}
                  >
                    <td className="border-t border-[#ebf2ec] px-3.5 py-3.5 align-top">
                      <div className="flex items-start gap-3">
                        {showImg ? (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#e5efe7] bg-white p-1">
                            <img
                              src={row.activeImageUrl as string}
                              alt={row.prod.name}
                              loading="lazy"
                              onError={() => markBroken(imgKey)}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#e5efe7] bg-[#f7faf6] text-base font-extrabold text-[#166534]"
                          >
                            #{row.idx + 1}
                          </div>
                        )}
                        <div>
                          <span className="inline-block rounded-full bg-[#e9f7ec] px-2 py-0.5 text-[10px] font-bold text-[#14532d]">
                            {row.prod.badge || `#${row.idx + 1} Recomendado`}
                          </span>
                          <p className="mt-1 font-extrabold text-[#07190f]">{row.prod.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="border-t border-[#ebf2ec] px-3.5 py-3.5 align-top">
                      {specsEntries.length > 0 ? (
                        <ul className="space-y-1 text-xs text-[#33453b]">
                          {specsEntries.map(([k, v]) => (
                            <li key={k}>
                              <span className="font-semibold text-[#5a6d62]">{k}:</span>{" "}
                              <strong className="text-[#07190f]">{v}</strong>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-xs text-[#5a6d62]">—</span>
                      )}
                    </td>
                    <td className="border-t border-[#ebf2ec] px-3.5 py-3.5 align-top text-xs text-[#33453b] max-w-[240px]">
                      {row.prod.idealFor || row.prod.summary || "Uso residencial"}
                    </td>
                    <td className="border-t border-[#ebf2ec] px-3.5 py-3.5 align-top whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1.5">
                        {row.activePriceDisplay && (
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-base font-extrabold text-[#07190f]">
                              {row.activePriceDisplay}
                            </span>
                            {row.activeListPriceDisplay &&
                              row.activeListPriceDisplay !== row.activePriceDisplay && (
                                <span className="text-xs text-[#64748b] line-through">
                                  {row.activeListPriceDisplay}
                                </span>
                              )}
                            {row.activeSavingsPct && row.activeSavingsPct > 0 && (
                              <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                -{row.activeSavingsPct}%
                              </span>
                            )}
                          </div>
                        )}
                        {row.activeOutOfStock && (
                          <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            ⚠️ Temporalmente sin stock
                          </span>
                        )}
                        {!row.activeOutOfStock && row.activeInStock && row.activePriceDisplay && (
                          <span className="inline-flex items-center text-[11px] font-bold text-[#15803d]">
                            ✓ En stock
                          </span>
                        )}
                        <a
                          href={row.activeUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="btn btn-amber text-xs py-2 px-3.5"
                        >
                          {region === "ES" ? "Ver en Amazon.es" : "Ver en Amazon.com"} →
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={`grid gap-4 ${gridClasses}`}>
          {resolvedRows.map((row) => {
            const { prod, idx } = row;
            const specsEntries = Object.entries(prod.specs || {});
            const imgKey = `card-${idx}-${row.activeImageUrl || "none"}`;
            const showLivePhoto = Boolean(row.activeImageUrl && !brokenImages[imgKey]);
            const isCardVertical = variant === "showcase" || variant === "vs" || effectiveCompact;

            return (
              <article
                key={`${prod.name}-${idx}`}
                className="flex flex-col justify-between rounded-xl border border-[#dbe7dd] bg-white p-4 sm:p-5 shadow-xs transition hover:border-[#16a34a]/50 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#e9f7ec] px-2.5 py-0.5 text-xs font-bold text-[#14532d]">
                      {prod.badge || `#${idx + 1} Recomendado`}
                    </span>
                    {prod.idealFor && !isCardVertical && (
                      <span className="text-xs font-medium text-[#4b5d52]">
                        Ideal: {prod.idealFor}
                      </span>
                    )}
                  </div>

                  {/* Contenedor principal con foto HD en marco blanco (o fallback limpio) */}
                  <div
                    className={`mt-3 ${
                      !isCardVertical && showLivePhoto
                        ? "grid gap-4 sm:grid-cols-[150px_1fr] sm:items-start"
                        : "flex flex-col gap-3"
                    }`}
                  >
                    {showLivePhoto ? (
                      <div
                        className={`flex items-center justify-center overflow-hidden rounded-xl border border-[#e5efe7] bg-white p-3 ${
                          isCardVertical ? "h-44 w-full" : "h-36 w-full sm:h-36 sm:w-[150px]"
                        }`}
                      >
                        <img
                          src={row.activeImageUrl as string}
                          alt={prod.name}
                          loading="lazy"
                          onError={() => markBroken(imgKey)}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      variant === "showcase" && (
                        <div className="flex h-28 w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#cde0d0] bg-gradient-to-br from-white to-[#f3f9f4] px-4 text-center">
                          <span className="text-2xl" aria-hidden="true">
                            🌿
                          </span>
                          <span className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                            Ficha Técnica Verificada
                          </span>
                        </div>
                      )
                    )}

                    <div className="min-w-0">
                      <h3 className="text-lg font-extrabold text-[#07190f]">{prod.name}</h3>

                      {prod.idealFor && isCardVertical && (
                        <p className="mt-1 text-xs font-semibold text-[#166534]">
                          Ideal: {prod.idealFor}
                        </p>
                      )}

                      {/* Bloque de precio y disponibilidad en vivo (EXCLUSIVO ES + live: true + price_display) */}
                      {row.activePriceDisplay && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-[#dcfce7] bg-[#f0fdf4] px-3 py-2">
                          <span className="text-xl font-extrabold text-[#07190f]">
                            {row.activePriceDisplay}
                          </span>
                          {row.activeListPriceDisplay &&
                            row.activeListPriceDisplay !== row.activePriceDisplay && (
                              <span className="text-xs font-medium text-[#64748b] line-through">
                                {row.activeListPriceDisplay}
                              </span>
                            )}
                          {row.activeSavingsPct && row.activeSavingsPct > 0 && (
                            <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-xs font-extrabold text-white">
                              -{row.activeSavingsPct}%
                            </span>
                          )}
                          {!row.activeOutOfStock && row.activeInStock && (
                            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#15803d] ring-1 ring-[#bbf7d0]">
                              ✓ En stock
                            </span>
                          )}
                        </div>
                      )}

                      {/* Alerta ámbar cuando is_out_of_stock === true + alternativas en stock */}
                      {row.activeOutOfStock && (
                        <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                          <p className="font-extrabold">
                            ⚠️ Temporalmente sin stock en Amazon.es
                          </p>
                          {row.inStockAlternatives.length > 0 ? (
                            <div className="mt-2 space-y-2">
                              <p className="text-[11px] font-semibold text-amber-900">
                                Alternativas disponibles ahora en stock:
                              </p>
                              <div className="grid gap-2">
                                {row.inStockAlternatives.map((alt) => (
                                  <a
                                    key={alt.asin}
                                    href={
                                      alt.detail_page_url ||
                                      `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`
                                    }
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-white p-2 transition hover:border-[#16a34a]"
                                  >
                                    {(alt.image_medium_url || alt.image_large_url) && (
                                      <img
                                        src={(alt.image_medium_url || alt.image_large_url) as string}
                                        alt={alt.title || "Alternativa disponible"}
                                        loading="lazy"
                                        className="h-10 w-10 shrink-0 rounded bg-white object-contain"
                                      />
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-xs font-bold text-[#07190f]">
                                        {alt.title || alt.asin}
                                      </p>
                                      <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                                        {alt.price_display && (
                                          <strong className="text-[#14532d]">
                                            {alt.price_display}
                                          </strong>
                                        )}
                                        <span className="font-semibold text-[#15803d]">
                                          ✓ En stock
                                        </span>
                                      </div>
                                    </div>
                                    <span className="shrink-0 text-[11px] font-bold text-[#166534]">
                                      Ver →
                                    </span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="mt-1 text-[11px] text-amber-900">
                              Puedes comprobar vendedores alternativos o versiones recientes en el enlace de Amazon.es.
                            </p>
                          )}
                        </div>
                      )}

                      {prod.summary && (
                        <p className="mt-2 text-sm leading-relaxed text-[#33453b]">
                          {prod.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Selector interactivo GetVariations (anchos de corte / baterías / formatos) */}
                  {row.matchesVariations && activeVariationsList.length > 1 && (
                    <div className="mt-3 rounded-xl border border-[#dbe7dd] bg-[#f7faf6] p-3">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#166534]">
                        {activeVariationDimensions.length > 0
                          ? `Opciones disponibles (${activeVariationDimensions.join(" / ")})`
                          : "Versiones / capacidades disponibles en Amazon.es"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {activeVariationsList.slice(0, 6).map((v) => {
                          const isSelected =
                            (row.selectedVar?.asin || row.liveItem?.asin) === v.asin;
                          return (
                            <button
                              key={v.asin}
                              type="button"
                              onClick={() =>
                                setSelectedVariations((prev) => ({ ...prev, [idx]: v.asin }))
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-bold transition ${
                                isSelected
                                  ? "border-[#16a34a] bg-[#14432a] text-white shadow-xs"
                                  : "border-[#cde0d0] bg-white text-[#1f3a29] hover:border-[#16a34a]"
                              }`}
                            >
                              <span>{v.label}</span>
                              {v.price_display && (
                                <span
                                  className={`ml-1.5 font-extrabold ${
                                    isSelected ? "text-[#bef264]" : "text-[#166534]"
                                  }`}
                                >
                                  {v.price_display}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {specsEntries.length > 0 && (
                    <dl
                      className={`mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f7faf6] p-3 text-xs ${
                        isCardVertical ? "" : "sm:grid-cols-4"
                      }`}
                    >
                      {specsEntries.slice(0, 4).map(([k, v]) => (
                        <div key={k}>
                          <dt className="font-semibold uppercase tracking-wide text-[#5a6d62]">
                            {k}
                          </dt>
                          <dd className="mt-0.5 font-bold text-[#07190f]">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {!effectiveCompact &&
                    variant !== "showcase" &&
                    ((prod.pros && prod.pros.length > 0) ||
                      (prod.cons && prod.cons.length > 0)) && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
                        {prod.pros && prod.pros.length > 0 && (
                          <div className="rounded-lg bg-[#f0fdf4] p-3">
                            <p className="font-bold text-[#14532d]">Puntos fuertes</p>
                            <ul className="mt-1 space-y-1 text-[#1f3a29]">
                              {prod.pros.map((p, pi) => (
                                <li key={pi}>✓ {p}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {prod.cons && prod.cons.length > 0 && (
                          <div className="rounded-lg bg-[#fffbeb] p-3">
                            <p className="font-bold text-[#92400e]">A tener en cuenta</p>
                            <ul className="mt-1 space-y-1 text-[#78350f]">
                              {prod.cons.map((c, ci) => (
                                <li key={ci}>• {c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ebf2ec] pt-3">
                  <span className="text-[11px] text-[#5a6d62]">
                    Tienda activa:{" "}
                    <strong>
                      {region === "ES" ? "Amazon.es (España)" : "Amazon.com (USA / Latam)"}
                    </strong>
                  </span>
                  <a
                    href={row.activeUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="btn btn-amber shine text-sm py-2.5 px-5"
                  >
                    {prod.ctaLabel ||
                      (region === "ES"
                        ? row.activePriceDisplay
                          ? "Comprar en Amazon.es"
                          : "Ver precio en Amazon.es"
                        : "Ver precio en Amazon.com")}{" "}
                    →
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-3 space-y-1 text-[11px] leading-relaxed text-[#5a6d62]">
        <p>
          Transparencia de afiliado: en calidad de Afiliado de Amazon, CortaTuCésped obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables, sin coste adicional para ti.
        </p>
        {isLiveES && hasAnyLivePrice && formattedFetchedAt && (
          <p className="font-medium text-[#4b5d52]">
            Precios y disponibilidad obtenidos de Amazon.es el{" "}
            <time dateTime={latestFetchedAt}>{formattedFetchedAt}</time> (hora de España). Los precios y el stock pueden variar en Amazon en el momento de la compra.
          </p>
        )}
      </div>
    </section>
  );
}
