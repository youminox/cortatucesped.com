import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: "Información legal, datos identificativos del titular y condiciones de uso de CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <SimplePage
      badge="Información Legal"
      title="Aviso Legal"
      description="Datos identificativos del titular y normas reguladoras del uso de CortaTuCésped.com."
    >
      <h2>1. Datos identificativos del titular</h2>
      <p>
        En cumplimiento del deber de información y transparencia digital, se informa que el sitio web{" "}
        <strong>{SITE_URL}</strong> ({SITE_NAME}) pertenece a:
      </p>
      <ul>
        <li><strong>Titular:</strong> {OWNER_NAME}</li>
        <li><strong>Domicilio:</strong> {OWNER_LOCATION}</li>
        <li><strong>Correo electrónico de contacto:</strong> <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a></li>
        <li><strong>Actividad:</strong> Publicación de guías técnicas, comparativas independientes de maquinaria de jardinería, monetización publicitaria (Google AdSense) y enlaces de afiliación (Programa de Afiliados de Amazon).</li>
      </ul>

      <h2>2. Condiciones generales de acceso y uso</h2>
      <p>
        El acceso a {SITE_NAME}.com atribuye la condición de usuario e implica la aceptación plena de este Aviso Legal. Los contenidos publicados tienen carácter estrictamente informativo y orientativo; antes de realizar tareas mecánicas o manipular cuchillas, consulta siempre el manual oficial del fabricante de tu equipo.
      </p>

      <h2>3. Propiedad intelectual e industrial</h2>
      <p>
        Todos los textos, tablas técnicas, código fuente, calculadoras interactivas y elementos gráficos propios de {SITE_NAME}.com están protegidos por la legislación vigente sobre propiedad intelectual. Las marcas comerciales citadas (Honda, Husqvarna, Bosch, Einhell, Makita, Greenworks, Worx, Gardena, Fiskars, entre otras) pertenecen a sus respectivos propietarios y se mencionan únicamente con fines descriptivos y comparativos.
      </p>

      <h2>4. Exclusión de responsabilidad</h2>
      <p>
        Los precios, disponibilidad y características mostradas en tiendas externas como Amazon pueden variar en tiempo real sin previo aviso. {OWNER_NAME} no se hace responsable de incidencias derivadas de compras realizadas en plataformas de terceros ni del uso indebido de maquinaria de corte sin medidas de seguridad.
      </p>
    </SimplePage>
  );
}
