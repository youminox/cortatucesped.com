import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: "Política de tratamiento y protección de datos personales de CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <SimplePage
      badge="Privacidad y RGPD"
      title="Política de Privacidad"
      description="Cómo recopilamos, protegemos y utilizamos los datos de navegación y consultas en CortaTuCésped.com."
    >
      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del tratamiento de los datos recabados en <strong>{SITE_URL}</strong> es{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_LOCATION}</strong>, con correo electrónico de contacto{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>

      <h2>2. Datos recopilados y finalidad</h2>
      <ul>
        <li><strong>Consultas voluntarias en el chat técnico IA:</strong> se almacenan de forma anónima junto a un identificador aleatorio de sesión para responder preguntas sobre maquinaria de jardinería y mejorar la calidad del asistente. No introduzcas datos sensibles ni financieros en el chat.</li>
        <li><strong>Correo electrónico:</strong> cuando nos escribes directamente a {SITE_EMAIL}, tratamos tu dirección únicamente para responder tu consulta.</li>
        <li><strong>Publicidad y analítica:</strong> este sitio utiliza Google AdSense (Publisher ID <code>ca-pub-1070738569472471</code>) para mostrar anuncios y financiar el contenido gratuito.</li>
      </ul>

      <h2>3. Conservación y derechos del usuario</h2>
      <p>
        Conservamos los registros técnicos únicamente durante el tiempo necesario para la prestación del servicio y cumplimiento legal. Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión, limitación u oposición escribiendo a{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
