import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { ADSENSE_CLIENT, OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: "Información sobre cookies técnicas, publicitarias de Google AdSense y enlaces de afiliados en CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <SimplePage
      badge="Cookies y Almacenamiento"
      title="Política de Cookies"
      description="Detalle transparente de las cookies y almacenamiento local empleados en CortaTuCésped.com."
    >
      <h2>1. Qué son las cookies</h2>
      <p>
        Las cookies y el almacenamiento local del navegador son pequeños archivos que permiten recordar preferencias técnicas (como el identificador anónimo de sesión del asistente técnico o la tienda Amazon seleccionada) y servir publicidad contextual relevante.
      </p>

      <h2>2. Tipos de cookies utilizadas en {SITE_NAME}.com</h2>
      <ul>
        <li><strong>Cookies y almacenamiento técnico propio:</strong> mantienen la sesión anónima del Asesor Jardín IA y preferencias de interfaz.</li>
        <li><strong>Google AdSense (<code>{ADSENSE_CLIENT}</code>):</strong> Google y sus socios pueden utilizar cookies para mostrar anuncios basados en visitas previas. Puedes gestionar la personalización desde <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Configuración de anuncios de Google</a>.</li>
        <li><strong>Amazon Afiliados:</strong> al hacer clic en un botón hacia Amazon.com o Amazon.es, Amazon puede depositar cookies de atribución propias sujetas a su política de privacidad.</li>
      </ul>

      <h2>3. Gestión y titularidad</h2>
      <p>
        Puedes bloquear o eliminar las cookies desde la configuración de tu navegador en cualquier momento. Para consultas adicionales, contacta con <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}) en{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
