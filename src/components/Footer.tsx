import Link from "next/link";
import { getCategories } from "@/lib/articles-server";
import { OWNER_LOCATION, SITE_EMAIL, SITE_NAME } from "@/lib/site";

export default function Footer() {
  const categories = getCategories();

  return (
    <footer className="mt-16 border-t border-[#1f4b32] bg-[#07190f] text-emerald-50">
      <div className="wrap py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-lg font-extrabold text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14432a] text-lg text-[#a3e635]">
                🌱
              </span>
              <span>
                {SITE_NAME}
                <span className="text-[#a3e635]">.com</span>
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
              Laboratorio editorial independiente especializado en cortacéspedes a batería, gasolina 4T, robots sin cable RTK, tractores, desbrozadoras y mantenimiento mecánico del jardín para España, EE. UU. y Latinoamérica.
            </p>
            <p className="mt-3 text-xs text-emerald-200/75">
              Ubicación: {OWNER_LOCATION}
              <br />
              Contacto oficial:{" "}
              <a href={`mailto:${SITE_EMAIL}`} className="underline hover:text-[#a3e635]">
                {SITE_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
              Maquinaria de Corte
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-emerald-100/85">
              {categories.slice(0, 4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}/`} className="hover:text-[#a3e635]">
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
              Mantenimiento y Herramientas
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-emerald-100/85">
              {categories.slice(4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}/`} className="hover:text-[#a3e635]">
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/calculadora-cortacesped/" className="font-semibold text-[#a3e635] hover:underline">
                  📐 Calculadora del Cortacésped Ideal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
              Transparencia y Legal
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-emerald-100/85">
              <li><Link href="/sobre-nosotros/" className="hover:text-[#a3e635]">Sobre Nosotros y Metodología</Link></li>
              <li><Link href="/contacto/" className="hover:text-[#a3e635]">Contacto</Link></li>
              <li><Link href="/aviso-afiliados-amazon/" className="hover:text-[#a3e635]">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/aviso-legal/" className="hover:text-[#a3e635]">Aviso Legal</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#a3e635]">Política de Privacidad</Link></li>
              <li><Link href="/politica-de-cookies/" className="hover:text-[#a3e635]">Política de Cookies</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#a3e635]">Términos y Condiciones</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-emerald-100/80 space-y-2">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}.com. Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline underline-offset-4 hover:text-[#a3e635] transition-colors"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p className="text-[11px] text-emerald-100/65">
            En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables en Amazon.com y Amazon.es. Desconecta siempre la bujía o retira la batería antes de limpiar o afilar cuchillas.
          </p>
        </div>
      </div>
    </footer>
  );
}
