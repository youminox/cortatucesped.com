import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: "Declaración de transparencia sobre el Programa de Afiliados de Amazon en CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <SimplePage
      badge="Transparencia Comercial"
      title="Aviso de Afiliados de Amazon"
      description="Declaración oficial sobre cómo financiamos nuestras comparativas independientes sin incrementar tu precio de compra."
    >
      <h2>Participación en el Programa de Afiliados de Amazon</h2>
      <p>
        <strong>{SITE_NAME}.com</strong>, sitio web propiedad de <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}, email{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>), participa en el Programa de Afiliados de Amazon EU y Amazon Services LLC, un programa de publicidad para afiliados diseñado para ofrecer a sitios web un modo de obtener comisiones por publicidad, publicitando e incluyendo enlaces a{" "}
        <strong>Amazon.com</strong> y <strong>Amazon.es</strong>.
      </p>
      <p>
        En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables. Esto{" "}
        <strong>no supone ningún coste adicional</strong> para el comprador y nos permite mantener gratuitas nuestras calculadoras, tablas comparativas y manuales de mantenimiento.
      </p>

      <h2>Marcado y precios</h2>
      <p>
        Todos los botones y enlaces comerciales hacia Amazon llevan los atributos <code>rel="nofollow sponsored"</code> y se abren en una nueva pestaña. Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus filiales.
      </p>
    </SimplePage>
  );
}
