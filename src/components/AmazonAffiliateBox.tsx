"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
  type ProductRecommendation,
} from "@/lib/amazon";

export default function AmazonAffiliateBox({
  products,
  title = "Modelos y repuestos recomendados en Amazon",
  compact = false,
}: {
  products: ProductRecommendation[];
  title?: string;
  compact?: boolean;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;

  return (
    <section
      aria-label={title}
      className="my-8 rounded-2xl border border-[#dbe7dd] bg-[#f7faf6] p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#166534]">
            Selección Técnica Verificada
          </p>
          <h2 className="mt-0.5 text-xl font-extrabold text-[#07190f]">{title}</h2>
        </div>

        <div
          className="inline-flex rounded-full border border-[#cde0d0] bg-white p-1 text-xs font-semibold"
          role="group"
          aria-label="Seleccionar tienda de Amazon"
        >
          <button
            type="button"
            onClick={() => setRegion("US")}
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

      <div className={`grid gap-4 ${compact ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
        {products.map((prod, idx) => {
          const url = buildAmazonUrl(prod, region);
          const specsEntries = Object.entries(prod.specs || {});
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
                  {prod.idealFor && (
                    <span className="text-xs font-medium text-[#4b5d52]">
                      Ideal: {prod.idealFor}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-lg font-extrabold text-[#07190f]">{prod.name}</h3>

                {prod.summary && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#33453b]">{prod.summary}</p>
                )}

                {specsEntries.length > 0 && (
                  <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f7faf6] p-3 text-xs sm:grid-cols-4">
                    {specsEntries.slice(0, 4).map(([k, v]) => (
                      <div key={k}>
                        <dt className="font-semibold uppercase tracking-wide text-[#5a6d62]">{k}</dt>
                        <dd className="mt-0.5 font-bold text-[#07190f]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {!compact && ((prod.pros && prod.pros.length > 0) || (prod.cons && prod.cons.length > 0)) && (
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
                  Tienda activa: <strong>{region === "ES" ? "Amazon.es (España)" : "Amazon.com (USA / Latam)"}</strong>
                </span>
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="btn btn-amber shine text-sm py-2.5 px-5"
                >
                  {prod.ctaLabel || (region === "ES" ? "Ver precio en Amazon.es" : "Ver precio en Amazon.com")} →
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-[#5a6d62]">
        Transparencia de afiliado: en calidad de Afiliado de Amazon, CortaTuCésped obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables, sin coste adicional para ti.
      </p>
    </section>
  );
}
