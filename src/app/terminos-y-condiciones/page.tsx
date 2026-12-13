import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones de Uso",
  description: "Términos y condiciones aplicables a la navegación y uso de herramientas de CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <SimplePage
      badge="Condiciones de Uso"
      title="Términos y Condiciones"
      description="Reglas de acceso, uso de calculadoras y exención de responsabilidad técnica de CortaTuCésped.com."
    >
      <h2>1. Aceptación y titularidad</h2>
      <p>
        El uso de <strong>{SITE_URL}</strong> ({SITE_NAME}), titularidad de <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}, contacto{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>), implica la aceptación de estos términos.
      </p>

      <h2>2. Uso de guías técnicas y calculadoras</h2>
      <p>
        La Calculadora del Cortacésped Ideal, las tablas de viscosidad de aceite y las guías de mantenimiento ofrecen estimaciones orientativas. Cada máquina presenta particularidades de fábrica; verifica siempre el manual del fabricante antes de cambiar lubricantes, combustible o componentes de corte.
      </p>

      <h2>3. Enlaces externos y disponibilidad</h2>
      <p>
        Este sitio enlaza a comercios externos como Amazon.com y Amazon.es. Los contratos de compraventa, envíos, garantías y devoluciones se rigen exclusivamente por las condiciones de la tienda donde el usuario realice su pedido.
      </p>
    </SimplePage>
  );
}
