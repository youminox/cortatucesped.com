import Image from "next/image";
import Link from "next/link";
import type { ArticleDocument, ArticleIndexEntry, CategoryHub } from "@/lib/articles-server";
import { OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import AmazonAffiliateBox from "./AmazonAffiliateBox";
import ArticleCard from "./ArticleCard";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import Footer from "./Footer";
import Header from "./Header";
import ReadingProgress from "./ReadingProgress";

export default function ArticleLayout({
  article,
  hub,
  related,
}: {
  article: ArticleDocument;
  hub: CategoryHub;
  related: ArticleIndexEntry[];
}) {
  const isTx = article.type === "transactional";
  const hasImg = Boolean(article.image?.src);
  const canonicalUrl = `${SITE_URL}${article.path}`;

  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
      headline: article.title,
      description: article.metaDescription || article.excerpt,
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      inLanguage: "es",
      author: {
        "@type": "Organization",
        name: `Equipo Técnico de ${SITE_NAME}`,
        url: `${SITE_URL}/sobre-nosotros/`,
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
      ...(hasImg && article.image
        ? {
            image: {
              "@type": "ImageObject",
              url: `${SITE_URL}${article.image.src}`,
              width: article.image.width || 1200,
              height: article.image.height || 675,
            },
          }
        : {}),
    },
  ];

  if (isTx && article.products && article.products.length > 0) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  if (article.faqs && article.faqs.length > 0) {
    schemaGraph.push({
      "@type": "FAQPage",
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <Header variant="light" />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": schemaGraph }} />

      <main className="wrap py-8 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: hub.name, href: `/${hub.slug}/` },
            { label: article.title },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <article className="min-w-0 lg:col-span-8">
            {/* Cabecera adaptativa: con fotografía real .webp < 100 KB o cabecera editorial tipográfica potente */}
            {hasImg && article.image ? (
              <header className="mb-7">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <Link
                    href={`/${hub.slug}/`}
                    className="rounded-full bg-[#e9f7ec] px-3 py-1 text-[#14532d] hover:bg-[#d5f0dc]"
                  >
                    {hub.icon} {hub.shortName}
                  </Link>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    {isTx ? "Comparativa Técnica" : "Guía Especializada"}
                  </span>
                  <span className="text-[#5a6d62]">
                    Actualizado: <time dateTime={article.dateModified}>{article.dateModified}</time> · {article.readingMinutes} min lectura
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#07190f] sm:text-4xl">
                  {article.title}
                </h1>

                <figure className="mt-5 overflow-hidden rounded-2xl border border-[#dbe7dd] bg-[#0d2b1b]">
                  <Image
                    src={article.image.src}
                    alt={article.image.alt}
                    width={article.image.width || 1200}
                    height={article.image.height || 675}
                    priority
                    sizes="(max-width: 1024px) 100vw, 780px"
                    className="h-auto w-full object-cover"
                  />
                </figure>
              </header>
            ) : (
              <header className="mb-7 rounded-3xl border border-[#cde0d0] bg-gradient-to-br from-[#07190f] via-[#0d2b1b] to-[#14432a] p-6 text-white sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <Link
                    href={`/${hub.slug}/`}
                    className="rounded-full bg-[#a3e635] px-3 py-1 text-[#07190f]"
                  >
                    {hub.icon} {hub.name}
                  </Link>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-emerald-100">
                    {isTx ? "Comparativa y Análisis Real" : "Manual Técnico"}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-4xl">
                  {article.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-emerald-200/90">
                  <span>Por Equipo Técnico {SITE_NAME}</span>
                  <span>•</span>
                  <span>
                    Actualizado: <time dateTime={article.dateModified}>{article.dateModified}</time>
                  </span>
                  <span>•</span>
                  <span>{article.words.toLocaleString("es-ES")} palabras ({article.readingMinutes} min)</span>
                </div>
              </header>
            )}

            {/* Caja de Retención: Respuesta Rápida / Veredicto + Puntos Clave */}
            <section className="mb-8 rounded-2xl border-l-4 border-[#16a34a] bg-[#f7faf6] p-5 sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                {isTx ? "Veredicto Rápido y Puntos Clave" : "Respuesta Directa y Puntos Clave"}
              </p>
              <p className="mt-2 text-base font-medium leading-relaxed text-[#0f1f16]">
                {article.quickAnswer}
              </p>
              {article.keyPoints && article.keyPoints.length > 0 && (
                <ul className="mt-4 grid gap-2 border-t border-[#dbe7dd] pt-4 text-sm text-[#1f3a29]">
                  {article.keyPoints.map((kp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5 font-extrabold text-[#16a34a]">✓</span>
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Tabla comparativa superior en artículos transaccionales */}
            {article.comparison && article.comparison.rows && article.comparison.rows.length > 0 && (
              <section className="mb-8" aria-label="Tabla comparativa técnica">
                <h2 className="mb-3 text-xl font-extrabold text-[#07190f]">
                  Tabla comparativa rápida de especificaciones
                </h2>
                <div className="overflow-x-auto rounded-2xl border border-[#dbe7dd] bg-white shadow-xs">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-[#0d2b1b] text-white">
                      <tr>
                        {article.comparison.columns.map((col, ci) => (
                          <th key={ci} className="px-3.5 py-3 font-bold whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {article.comparison.rows.map((row, ri) => (
                        <tr
                          key={ri}
                          className={ri % 2 === 0 ? "bg-white" : "bg-[#f7faf6]"}
                        >
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`border-t border-[#ebf2ec] px-3.5 py-3 ${
                                ci === 0 ? "font-extrabold text-[#07190f]" : "text-[#33453b]"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Tabla de Contenidos móvil */}
            {article.toc && article.toc.length > 0 && (
              <details className="mb-7 rounded-2xl border border-[#dbe7dd] bg-white p-4 lg:hidden">
                <summary className="cursor-pointer text-sm font-extrabold text-[#07190f]">
                  Índice de contenidos ({article.toc.length} secciones)
                </summary>
                <ol className="mt-3 space-y-1.5 pl-4 text-xs text-[#166534] list-decimal">
                  {article.toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="hover:underline">
                        {t.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            {/* Tarjetas Amazon arriba en transaccionales */}
            {isTx && article.products && article.products.length > 0 && (
              <AmazonAffiliateBox
                products={article.products}
                title="Comparativa de modelos recomendados en Amazon"
              />
            )}

            {/* Cuerpo HTML técnico */}
            <div
              className="prose-ctc"
              dangerouslySetInnerHTML={{ __html: article.html }}
            />

            {/* Tarjeta contextual Amazon en informativos */}
            {!isTx && article.products && article.products.length > 0 && (
              <AmazonAffiliateBox
                products={article.products}
                title="Herramientas y repuestos recomendados para esta tarea"
                compact
              />
            )}

            {/* Alerta de seguridad mecánica */}
            <aside className="my-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
              <p className="font-extrabold">⚠️ Protocolo de seguridad mecánica</p>
              <p className="mt-1 leading-relaxed">
                Antes de limpiar la carcasa, revisar atascos o desmontar la cuchilla, apaga por completo la máquina y{" "}
                <strong>desconecta el capuchón de la bujía</strong> (en motores de gasolina) o{" "}
                <strong>extrae la batería Li-Ion / desenchufa el cable</strong> (en modelos eléctricos). Usa siempre guantes anticorte y gafas de protección.
              </p>
            </aside>

            {/* FAQs desplegables */}
            {article.faqs && article.faqs.length > 0 && (
              <section className="my-10" aria-label="Preguntas frecuentes">
                <h2 className="mb-4 text-2xl font-extrabold text-[#07190f]">
                  Preguntas frecuentes
                </h2>
                <div className="space-y-3">
                  {article.faqs.map((faq, fi) => (
                    <details
                      key={fi}
                      open={fi === 0}
                      className="group rounded-2xl border border-[#dbe7dd] bg-white p-4 sm:p-5"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-[#07190f] sm:text-base">
                        <span>{faq.q}</span>
                        <span className="text-[#16a34a] transition group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-3 border-t border-[#ebf2ec] pt-3 text-sm leading-relaxed text-[#33453b]">
                        {faq.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Caja de autoría E-E-A-T */}
            <section className="mt-10 rounded-2xl border border-[#dbe7dd] bg-[#f7faf6] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                    Revisión Editorial E-E-A-T
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-[#07190f]">
                    Equipo Técnico de {SITE_NAME} · Dirección de {OWNER_NAME}
                  </h3>
                </div>
                <Link
                  href="/sobre-nosotros/"
                  className="text-xs font-bold text-[#166534] hover:underline"
                >
                  Ver metodología técnica →
                </Link>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4b5d52]">
                Analizamos manuales de fabricante, fichas de par motor, anchuras de corte, autonomías Li-Ion, tablas de viscosidad SAE y protocolos agronómicos para ofrecer guías precisas adaptadas a jardines de España, EE. UU. y Latinoamérica.
              </p>
            </section>
          </article>

          {/* Barra lateral escritorio: TOC sticky + Calculadora CTA */}
          <aside className="min-w-0 hidden lg:col-span-4 lg:block">
            <div className="sticky top-24 space-y-5">
              {article.toc && article.toc.length > 0 && (
                <div className="rounded-2xl border border-[#dbe7dd] bg-[#f7faf6] p-5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                    En esta guía
                  </p>
                  <ol className="mt-3 space-y-2 text-xs font-medium text-[#1f3a29] list-decimal pl-4">
                    {article.toc.map((t) => (
                      <li key={t.id}>
                        <a href={`#${t.id}`} className="hover:text-[#16a34a] hover:underline">
                          {t.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="rounded-2xl bg-[#07190f] p-5 text-white">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
                  Herramienta gratuita
                </p>
                <h3 className="mt-1.5 text-lg font-extrabold text-white">
                  Calculadora del Cortacésped Ideal
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-emerald-100/85">
                  Indica tus m², inclinación y prioridad para obtener ancho de corte exacto, potencia recomendada y tipo de máquina óptima.
                </p>
                <Link href="/calculadora-cortacesped/" className="btn btn-lime mt-4 w-full text-xs">
                  Calcular mi cortacésped →
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Artículos relacionados sincronizados por releaseAt */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-[#dbe7dd] pt-10" aria-label="Guías relacionadas">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-[#07190f]">Guías relacionadas</h2>
              <Link href={`/${hub.slug}/`} className="text-xs font-bold text-[#166534] hover:underline">
                Ver todo en {hub.shortName} →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ArticleCard key={r.path} article={r} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
