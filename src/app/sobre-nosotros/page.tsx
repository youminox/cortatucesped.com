import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Técnica Editorial",
  description:
    "Conoce el equipo técnico, la metodología de pruebas y el compromiso de seguridad mecánica e independencia editorial de CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <SimplePage
      badge="E-E-A-T y Metodología"
      title={`Sobre ${SITE_NAME} y Nuestra Metodología Editorial`}
      description="Análisis técnico independiente en español sobre cortacéspedes, robots sin cable RTK, desbrozadoras, tractores y mantenimiento de motores pequeños."
    >
      <h2>Quién dirige {SITE_NAME}.com</h2>
      <p>
        <strong>{SITE_NAME}.com</strong> es un medio editorial especializado propiedad de{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_LOCATION}</strong> (contacto oficial:{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>). Nuestro propósito es ayudar a propietarios de jardines residenciales, parcelas y fincas de España, Estados Unidos y Latinoamérica a elegir la maquinaria de corte más fiable y mantener sus motores 4T/2T y baterías Li-Ion con criterio técnico real.
      </p>

      <h2>Cómo evaluamos cada cortacésped, robot y herramienta</h2>
      <ul>
        <li>
          <strong>Dimensionamiento real por superficie y pendiente:</strong> contrastamos el ancho de corte en cm, la capacidad del saco en litros, el voltaje y amperaje-hora (V×Ah) en plataformas inalámbricas y la cilindrada real (cc OHV) en motores de gasolina frente al rendimiento efectivo en jardines reales.
        </li>
        <li>
          <strong>Mantenimiento y disponibilidad de repuestos:</strong> priorizamos marcas con acceso sencillo a cuchillas de recambio, filtros de aire, bujías, aceite SAE 30 / 10W-30, cabezales de hilo y baterías compatibles.
        </li>
        <li>
          <strong>Cobertura hispana unificada:</strong> integramos especificaciones y terminología útil tanto para España (<em>cortacésped, desbrozadora, escarificador</em>) como para Latinoamérica y EE. UU. (<em>cortadora de pasto, podadora, naftera, bordeadora, orilladora</em>).
        </li>
      </ul>

      <h2>Compromiso estricto de seguridad mecánica</h2>
      <p>
        Todas nuestras guías de taller, afilado de cuchillas, limpieza de carcasa y mantenimiento de carburador exigen como primer paso innegociable{" "}
        <strong>desconectar el capuchón de la bujía en máquinas de gasolina</strong> o{" "}
        <strong>retirar la batería Li-Ion / desconectar la toma eléctrica</strong> antes de acercar las manos a la zona de corte, además de utilizar guantes anticorte, calzado cerrado y protección ocular y auditiva.
      </p>

      <h2>Transparencia e independencia</h2>
      <p>
        El sitio se financia mediante publicidad contextual (Google AdSense) y programas de afiliación como Amazon Afiliados (
        <Link href="/aviso-afiliados-amazon/">ver aviso completo de afiliados</Link>). Las recomendaciones nunca se venden a fabricantes ni dependen de acuerdos comerciales exclusivos.
      </p>
    </SimplePage>
  );
}
