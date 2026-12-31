import type { Metadata } from "next";
import Link from "next/link";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import ArticleCard from "@/components/ArticleCard";
import { JsonLd } from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeroSearch from "@/components/HeroSearch";
import MowerCalculatorClient from "@/components/MowerCalculatorClient";
import ReadingProgress from "@/components/ReadingProgress";
import TechOrbitClient from "@/components/TechOrbitClient";
import { FEATURED_HOME_MOWERS } from "@/lib/amazon";
import {
  getCategories,
  getFeaturedVisualGallery,
  getPublishedArticles,
  getSearchPayload,
} from "@/lib/articles-server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "CortaTuCésped: Comparativas de Cortacéspedes, Robots RTK y Mantenimiento",
  description:
    "Guías técnicas y comparativas reales de cortacéspedes a batería, gasolina 4T autopropulsados, robots sin cable GPS/RTK, desbrozadoras, aceites SAE 30 y cuidado del césped.",
  alternates: { canonical: `${SITE_URL}/` },
};

const MARQUEE_1 = [
  "Batería Li-Ion 18V / 36V / 56V",
  "Motores 4T OHV · SAE 30 y 10W-30",
  "Robots sin cable GPS / RTK",
  "Tracción Autopropulsada",
  "Sistema Mulching 3 en 1",
  "Desbrozadoras y Bordeadoras",
  "Afilado y Equilibrado de Cuchillas",
  "Escarificadores y Aireadores",
];

const MARQUEE_2 = [
  "Ancho de corte 32 cm a 122 cm",
  "Pendientes hasta 80% AWD",
  "Césped Bermuda · Festuca · Kikuyo",
  "Comparativas Amazon.com y Amazon.es",
  "Protocolo de Seguridad Mecánica",
  "Sin humo · Bajo nivel sonoro dB",
  "Repuestos: Bujías · Filtros · Hilo",
  "Tractores Hidrostáticos y Helicoidales",
];

const HOME_FAQS = [
  {
    q: "¿Qué tipo de cortacésped elegir según los metros cuadrados de mi jardín?",
    a: "Hasta 150 m² planos funciona muy bien un manual helicoidal o un eléctrico ligero de 32–34 cm. Entre 150 y 600 m² destacan los cortacéspedes a batería 36V–56V o robots autónomos. A partir de 600 m² o en terrenos con pendiente conviene un gasolina 4T autopropulsado de 46–53 cm, y por encima de 1,500 m² un tractor cortacésped.",
  },
  {
    q: "¿Qué aceite lleva un cortacésped o podadora de gasolina de 4 tiempos?",
    a: "La mayoría de motores 4T (Honda GCV, Briggs & Stratton, Loncin) utilizan aceite específico SAE 30 en climas templados y cálidos (> 4 °C) o multigrado 10W-30 / sintético 5W-30 para todo el año, con capacidades habituales entre 450 ml y 600 ml según cilindrada. Nunca mezcles aceite con gasolina en un motor 4T.",
  },
  {
    q: "¿Merece la pena un robot cortacésped sin cable perimetral GPS/RTK?",
    a: "Sí en jardines con zonas separadas, cambios frecuentes de parterres o suelos donde enterrar cable perimetral es costoso. Los modelos RTK y con cámara IA mapean virtualmente desde el móvil con precisión centimétrica, siempre que la antena tenga vista despejada al cielo.",
  },
  {
    q: "¿Cómo funcionan los enlaces a Amazon en CortaTuCésped?",
    a: "Detectamos automáticamente si navegas desde España/Europa (Amazon.es) o desde EE. UU./Latinoamérica (Amazon.com) y además puedes alternar de tienda con un clic en cada comparativa, manteniendo precios y disponibilidad actualizados sin coste extra.",
  },
];

export default function HomePage() {
  const categories = getCategories();
  const published = getPublishedArticles();
  const visualGallery = getFeaturedVisualGallery();
  const searchItems = getSearchPayload();

  const catNameMap = new Map(categories.map((c) => [c.slug, c.name]));

  // Guías mecánicas / WP potenciadas clave (incluye las 3 URLs indexadas en GSC)
  const maintenanceSpotlight = published
    .filter((a) => a.category === "mantenimiento-y-motores" || a.source === "wp")
    .slice(0, 6);

  const countByCat = new Map<string, number>();
  for (const a of published) {
    countByCat.set(a.category, (countByCat.get(a.category) || 0) + 1);
  }

  return (
    <>
      <ReadingProgress />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <main>
        {/* 1. Hero Editorial de Ingeniería y Jardinería */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#07190f] via-[#0d2b1b] to-[#14432a] py-14 text-white sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#a3e635]/15 blur-3xl"
          />
          <div className="wrap relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/40 bg-[#a3e635]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#bef264]">
                Ingeniería de Jardín · España, EE. UU. y Latam
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Elige el cortacésped exacto para los{" "}
                <span className="text-[#a3e635]">m² y pendiente</span> de tu jardín
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
                Comparativas técnicas sin relleno de cortacéspedes a batería Li-Ion, gasolina 4T autopropulsados, robots sin cable RTK, tractores, desbrozadoras y manuales mecánicos reales de aceite, bujías y cuchillas.
              </p>

              <HeroSearch items={searchItems} />

              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#calculadora" className="btn btn-lime shine text-sm">
                  📐 Calcular mi cortacésped ideal
                </a>
                <a href="#galeria-comparativas" className="btn btn-glass text-sm">
                  Ver comparativas destacadas ↓
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-3.5 rounded-3xl border border-white/15 bg-white/5 p-5 backdrop-blur-md">
                <div className="rounded-2xl bg-[#07190f]/80 p-4">
                  <p className="text-3xl font-extrabold text-[#a3e635]">{published.length}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-100/85">
                    Guías y comparativas activas verificadas
                  </p>
                </div>
                <div className="rounded-2xl bg-[#07190f]/80 p-4">
                  <p className="text-3xl font-extrabold text-white">{categories.length}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-100/85">
                    Silos técnicos de corte y motores
                  </p>
                </div>
                <div className="rounded-2xl bg-[#07190f]/80 p-4">
                  <p className="text-2xl font-extrabold text-[#fbbf24]">US + ES</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-100/85">
                    Precios geolocalizados Amazon.com y Amazon.es
                  </p>
                </div>
                <div className="rounded-2xl bg-[#07190f]/80 p-4">
                  <p className="text-2xl font-extrabold text-white">100%</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-100/85">
                    Fichas reales: cm, m², cc, V×Ah, dB y kg
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Cinta Marquee doble 60fps (estilo prunex1.com) */}
        <div className="border-b border-[#dbe7dd] bg-[#f7faf6] py-4">
          <div className="marquee">
            <div className="marquee-track">
              {[...MARQUEE_1, ...MARQUEE_1].map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-full border border-[#cde0d0] bg-white px-4 py-1.5 text-xs font-bold text-[#14532d]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="marquee mt-2.5">
            <div className="marquee-track reverse">
              {[...MARQUEE_2, ...MARQUEE_2].map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-full border border-[#dbe7dd] bg-[#0d2b1b] px-4 py-1.5 text-xs font-bold text-emerald-100"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Sección Obligatoria de Artículos con Fotografías Reales (.webp < 100 KB) */}
        {visualGallery.length > 0 && (
          <section id="galeria-comparativas" className="wrap py-14" data-reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                  Comparativas Estrella de Maquinaria
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-[#07190f] sm:text-4xl">
                  Guías de compra destacadas con análisis técnico
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#4b5d52]">
                Evaluamos ancho de corte, autonomía real, tracción en pendientes y disponibilidad de repuestos en los modelos mejor valorados.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visualGallery.map((art, idx) => (
                <ArticleCard
                  key={art.path}
                  article={art}
                  categoryLabel={catNameMap.get(art.category)}
                  priority={idx < 4}
                />
              ))}
            </div>
          </section>
        )}

        {/* 3B. Escaparate Top 3 Cortacéspedes Estrella en Amazon (ES Live + US) */}
        <section id="top-cortacespedes-amazon" className="wrap pb-8" data-reveal>
          <AmazonAffiliateBox
            variant="showcase"
            products={FEATURED_HOME_MOWERS}
            title="Top 3 cortacéspedes estrella en Amazon"
            subtitle="Batería Li-Ion 36V, robot sin cable GPS/RTK y eléctrico urbano: los 3 modelos más equilibrados según nuestras pruebas técnicas."
          />
        </section>

        {/* 4. Calculadora y Selector Interactivo del Cortacésped Ideal */}
        <section id="calculadora" className="bg-[#f7faf6] py-14 border-y border-[#dbe7dd]" data-reveal>
          <div className="wrap">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                  Herramienta Interactiva Gratuita
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-[#07190f] sm:text-4xl">
                  Calculadora y selector del cortacésped ideal
                </h2>
              </div>
              <Link
                href="/calculadora-cortacesped/"
                className="text-xs font-bold text-[#166534] hover:underline"
              >
                Abrir calculadora en pantalla completa →
              </Link>
            </div>
            <MowerCalculatorClient />
          </div>
        </section>

        {/* 5. Radiografía Interactiva de Tecnologías (estilo IngredientOrbit de prunex1.com) */}
        <section className="wrap py-14" data-reveal>
          <div className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
              Comparativa de Tecnologías de Corte
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-[#07190f] sm:text-4xl">
              ¿Qué sistema rinde mejor en tu parcela?
            </h2>
          </div>
          <TechOrbitClient />
        </section>

        {/* 6. Los 8 Silos Temáticos Indexables (todo a <= 3 clics desde la Home) */}
        <section className="bg-[#07190f] py-14 text-white" data-reveal>
          <div className="wrap">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
                  Arquitectura por Especialidad
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">
                  Explora nuestros 8 hubs técnicos
                </h2>
              </div>
              <p className="max-w-md text-sm text-emerald-100/80">
                Cada categoría agrupa comparativas comerciales, repuestos y manuales de mantenimiento sin contenido duplicado.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/${cat.slug}/`}
                  className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-5 transition duration-200 hover:-translate-y-1 hover:border-[#a3e635]/60 hover:bg-white/10"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{cat.icon}</span>
                      <span className="rounded-full bg-[#a3e635]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#bef264]">
                        {countByCat.get(cat.slug) || 0} guías
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-white group-hover:text-[#a3e635]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                      {cat.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-block text-xs font-bold text-[#a3e635]">
                    Entrar al hub →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Guías Mecánicas y de Mantenimiento más buscadas */}
        {maintenanceSpotlight.length > 0 && (
          <section className="wrap py-14" data-reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                  Taller Mecánico y Agronomía
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-[#07190f] sm:text-4xl">
                  Manuales esenciales de aceite, gasolina y cuidado del césped
                </h2>
              </div>
              <Link
                href="/mantenimiento-y-motores/"
                className="text-xs font-bold text-[#166534] hover:underline"
              >
                Ver todos los manuales mecánicos →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {maintenanceSpotlight.map((art) => (
                <ArticleCard
                  key={art.path}
                  article={art}
                  categoryLabel={catNameMap.get(art.category)}
                />
              ))}
            </div>
          </section>
        )}

        {/* 8. FAQs de Portada */}
        <section className="wrap pb-10" data-reveal>
          <div className="rounded-3xl border border-[#dbe7dd] bg-[#f7faf6] p-6 sm:p-10">
            <h2 className="text-2xl font-extrabold text-[#07190f] sm:text-3xl">
              Preguntas frecuentes sobre {SITE_NAME} y elección de cortacésped
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {HOME_FAQS.map((f, i) => (
                <details
                  key={i}
                  open={i < 2}
                  className="rounded-2xl border border-[#dbe7dd] bg-white p-5"
                >
                  <summary className="cursor-pointer text-sm font-extrabold text-[#07190f]">
                    {f.q}
                  </summary>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#33453b]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
