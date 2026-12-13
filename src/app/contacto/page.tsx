import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { OWNER_LOCATION, OWNER_NAME, SITE_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Canales de contacto editorial, soporte técnico y consultas legales de CortaTuCésped.com.",
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactoPage() {
  return (
    <SimplePage
      badge="Atención y Soporte"
      title={`Contacto — ${SITE_NAME}.com`}
      description="Escríbenos para sugerir comparativas, corregir especificaciones técnicas o resolver consultas legales y de privacidad."
    >
      <h2>Datos de contacto oficiales</h2>
      <ul>
        <li><strong>Titular responsable:</strong> {OWNER_NAME}</li>
        <li><strong>Domicilio:</strong> {OWNER_LOCATION}</li>
        <li>
          <strong>Correo electrónico:</strong>{" "}
          <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>
        </li>
      </ul>

      <h2>¿Buscas ayuda inmediata para elegir máquina?</h2>
      <p>
        Puedes utilizar nuestra{" "}
        <Link href="/calculadora-cortacesped/">Calculadora del Cortacésped Ideal</Link> o abrir el{" "}
        <strong>Asesor Jardín IA</strong> en la esquina inferior derecha para recibir recomendaciones por m², pendiente y mantenimiento de motores 4T/2T en segundos.
      </p>
    </SimplePage>
  );
}
