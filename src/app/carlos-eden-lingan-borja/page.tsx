import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { OWNER_LOCATION, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Titular y Director Editorial",
  description:
    "Página oficial de titularidad de CortaTuCésped.com: CARLOS EDEN LINGAN BORJA (Charlie Lingan), fundador, propietario legal y responsable editorial de nuestras guías de cortacéspedes y mantenimiento de jardín.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: CANONICAL_URL,
    siteName: SITE_NAME,
    title: `CARLOS EDEN LINGAN BORJA (Charlie Lingan) | ${SITE_NAME}`,
    description:
      "Titularidad oficial, trayectoria empresarial y compromiso E-E-A-T de CortaTuCésped.com.",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: CANONICAL_URL,
    name: `CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Titular de ${SITE_NAME}.com`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <Header variant="light" />
      <main className="bg-[#f7faf6]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
        />

        {/* Cabecera Editorial Bosque & Lima */}
        <section className="wrap pt-8 pb-6">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: "CARLOS EDEN LINGAN BORJA" },
            ]}
          />

          <div className="rounded-3xl bg-gradient-to-br from-[#07190f] via-[#0d2b1b] to-[#14432a] p-7 sm:p-10 md:p-12 text-white shadow-lg border border-[#1f4b32]">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#07190f]">
              Titularidad Oficial · Transparencia E-E-A-T
            </span>

            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="mt-2 text-lg sm:text-xl font-semibold text-[#bef264]">
              Más conocido como Charlie Lingan — Propietario Legal de cortatucesped.com
            </p>

            <p className="mt-5 max-w-3xl text-sm sm:text-base leading-relaxed text-emerald-50/90">
              <strong className="text-white">cortatucesped.com</strong> es propiedad de{" "}
              <strong className="text-white">CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan</strong>,
              fundador, titular legal y director editorial responsable del proyecto. Esta ficha oficial
              garantiza transparencia total hacia nuestros lectores y acredita el cumplimiento de los
              lineamientos de <strong className="text-white">Google AdSense</strong>, el{" "}
              <strong className="text-white">Acuerdo Operativo de Amazon Afiliados</strong> y los
              principios de experiencia, fiabilidad y autoría{" "}
              <strong className="text-white">E-E-A-T</strong> de Google.
            </p>
          </div>
        </section>

        {/* Layout Variante 3: Columna izquierda de credenciales empresariales + columna derecha de misión y rigor */}
        <section className="wrap py-6 md:py-10">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Izquierda (5 cols): Tarjeta de trayectoria empresarial y ficha verificada */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl bg-[#0d2b1b] text-emerald-50 border border-[#1f4b32] p-6 sm:p-7 shadow-md space-y-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#a3e635] text-[#07190f] font-extrabold text-lg">
                    CL
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#a3e635]">
                      Trayectoria Empresarial
                    </p>
                    <h2 className="text-lg font-extrabold text-white">
                      Emprendedor y constructor de marcas
                    </h2>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-emerald-100/85">
                  <strong>Charlie Lingan</strong> (CARLOS EDEN LINGAN BORJA) combina la dirección de
                  proyectos editoriales técnicos con una trayectoria probada creando y administrando
                  empresas reales de comercio electrónico y servicios especializados. Ese criterio
                  operativo —basado en fiabilidad mecánica, postventa y control de procesos— respalda
                  cada guía de <strong>cortatucesped.com</strong>.
                </p>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-extrabold text-[#bef264]">You Minox</p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                      Marca consolidada en comercio electrónico y cuidado personal, escalada con foco en
                      calidad de fórmula, marketing digital y experiencia de cliente.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-extrabold text-[#bef264]">Venzzio</p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                      Firma de gafas de sol y accesorios que integra selección exigente de materiales,
                      identidad propia y venta directa digital.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-extrabold text-[#bef264]">Proflimsa</p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                      Empresa de servicios de limpieza industrial con décadas de trayectoria formal,
                      disciplina operativa y estándares certificados de gestión.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#dbe7dd] bg-white p-6 shadow-sm space-y-3">
                <h3 className="text-base font-extrabold text-[#0f1f16]">
                  Datos Oficiales del Responsable
                </h3>
                <dl className="divide-y divide-[#dbe7dd] text-sm">
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4b5d52]">Titular legal</dt>
                    <dd className="font-bold text-[#0f1f16] text-right">CARLOS EDEN LINGAN BORJA</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4b5d52]">Nombre conocido</dt>
                    <dd className="font-bold text-[#166534] text-right">Charlie Lingan</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4b5d52]">Domicilio</dt>
                    <dd className="font-semibold text-[#0f1f16] text-right">{OWNER_LOCATION}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#4b5d52]">Email oficial</dt>
                    <dd className="font-semibold text-right">
                      <a
                        href="mailto:info@charlielingan.com"
                        className="text-[#166534] underline underline-offset-4 hover:text-[#16a34a]"
                      >
                        info@charlielingan.com
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>

            {/* Derecha (7 cols): Propósito de CortaTuCésped y compromiso editorial */}
            <div className="lg:col-span-7 space-y-6">
              <article className="rounded-3xl border border-[#dbe7dd] bg-white p-6 sm:p-8 shadow-sm space-y-4">
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                  Propósito de cortatucesped.com
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f1f16]">
                  Comparativas mecánicas claras para cuidar tu jardín sin equivocarte de máquina
                </h2>
                <p className="text-[#1e2d24] leading-relaxed">
                  Elegir un cortacésped o mantener un motor de jardín no debería depender de fichas
                  comerciales ambiguas. <strong>cortatucesped.com</strong> nació para responder con rigor
                  práctico a las dudas reales de propietarios de jardines, patios y parcelas: qué ancho de
                  corte y amperaje (V×Ah) necesita un cortacésped a batería según los metros cuadrados,
                  cuándo conviene un motor gasolina 4T autopropulsado en terrenos con pendiente o hierba
                  densa, qué diferencias reales aporta un robot cortacésped sin cable GPS/RTK y cómo
                  realizar correctamente el mantenimiento preventivo.
                </p>
                <p className="text-[#1e2d24] leading-relaxed">
                  Además de nuestras tablas comparativas y nuestra calculadora interactiva, publicamos
                  manuales concretos sobre aceites SAE 30 y 10W-30, limpieza de carburadores, bujías,
                  desbrozadoras y afilado seguro de cuchillas. Nuestro objetivo es que cada lector tome
                  decisiones informadas que ahorren dinero en reparaciones evitables y prolonguen años
                  la vida útil de su maquinaria.
                </p>
              </article>

              <article className="rounded-3xl border border-[#dbe7dd] bg-white p-6 sm:p-8 shadow-sm space-y-4">
                <span className="inline-block rounded-full bg-lime-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#14432a]">
                  Seguridad, Independencia y Afiliados
                </span>
                <h2 className="text-2xl font-extrabold text-[#0f1f16]">
                  Estándares verificables y transparencia comercial
                </h2>
                <p className="text-[#1e2d24] leading-relaxed">
                  Todo el contenido de <strong>cortatucesped.com</strong> prioriza la seguridad mecánica
                  —recordando siempre desconectar la bujía o extraer la batería antes de intervenir la
                  carcasa o la cuchilla— y la disponibilidad real de repuestos. El portal se sostiene
                  mediante publicidad display de <strong>Google AdSense</strong> y enlaces de afiliación
                  regulados por el <strong>Acuerdo Operativo de Amazon Afiliados</strong>, sin que ello
                  altere el precio al comprador ni comprometa nuestra objetividad técnica.
                </p>
                <div className="flex flex-wrap gap-4 pt-2 text-sm font-semibold text-[#166534]">
                  <Link href="/sobre-nosotros/" className="underline underline-offset-4 hover:text-[#16a34a]">
                    Metodología editorial
                  </Link>
                  <Link href="/aviso-afiliados-amazon/" className="underline underline-offset-4 hover:text-[#16a34a]">
                    Aviso de afiliados
                  </Link>
                  <Link href="/aviso-legal/" className="underline underline-offset-4 hover:text-[#16a34a]">
                    Aviso legal
                  </Link>
                  <Link href="/calculadora-cortacesped/" className="underline underline-offset-4 hover:text-[#16a34a]">
                    Calculadora del cortacésped
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Banda final: Contacto directo y enlace oficial único dofollow */}
        <section className="wrap pt-4 pb-16">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#dbe7dd] bg-white p-7 shadow-sm flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#166534]">
                  Contacto Directo Oficial
                </span>
                <h2 className="text-2xl font-extrabold text-[#0f1f16]">
                  Consultas técnicas, correcciones o propuestas comerciales
                </h2>
                <p className="text-sm sm:text-base text-[#1e2d24] leading-relaxed">
                  Si deseas reportar una actualización técnica en un modelo de cortacésped o robot RTK,
                  sugerir una nueva comparativa, ejercer tus derechos de privacidad o plantear una
                  consulta comercial sobre <strong>cortatucesped.com</strong>, escribe directamente al
                  correo oficial del titular:
                </p>
              </div>
              <div>
                <a href="mailto:info@charlielingan.com" className="btn btn-primary text-sm">
                  info@charlielingan.com
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-[#1f4b32] bg-[#07190f] text-emerald-50 p-7 shadow-md flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#a3e635]/15 border border-[#a3e635]/40 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
                  Sitio Oficial del Fundador
                </span>
                <h2 className="text-2xl font-extrabold text-white">
                  Trayectoria completa y otros proyectos digitales
                </h2>
                <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
                  Si te interesa ampliar información sobre el recorrido empresarial, la experiencia
                  creando marcas y los distintos portales especializados impulsados por el titular de
                  este proyecto, puedes{" "}
                  <a
                    href="https://charlielingan.com"
                    className="font-bold text-[#a3e635] underline decoration-[#a3e635]/70 underline-offset-4 hover:text-white transition-colors"
                  >
                    conocer más sobre Charlie Lingan
                  </a>{" "}
                  en su espacio personal oficial.
                </p>
              </div>
              <p className="border-t border-white/10 pt-3 text-xs text-emerald-200/70">
                Dirección editorial y titularidad: CARLOS EDEN LINGAN BORJA · cortatucesped.com
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
