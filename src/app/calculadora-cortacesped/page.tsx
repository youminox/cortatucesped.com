import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MowerCalculatorClient from "@/components/MowerCalculatorClient";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Calculadora del Cortacésped Ideal por m², Pendiente y Tipo de Césped",
  description:
    "Calcula en segundos el ancho de corte en cm, la potencia óptima (V/Ah, W o cc) y si tu jardín necesita robot RTK, cortacésped a batería, gasolina autopropulsado, eléctrico o tractor.",
  alternates: { canonical: `${SITE_URL}/calculadora-cortacesped/` },
};

export default function CalculatorPage() {
  return (
    <>
      <Header variant="light" />
      <main className="wrap py-10">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: "Calculadora del Cortacésped Ideal" },
          ]}
        />
        <header className="mb-8 rounded-3xl bg-[#07190f] p-7 text-white sm:p-10">
          <span className="inline-block rounded-full bg-[#a3e635] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#07190f]">
            Selector Técnico por m²
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
            Calculadora y Selector del Cortacésped Ideal
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/85">
            Ajusta superficie, pendiente, obstáculos y prioridad para conocer la tecnología exacta, el ancho de corte en cm y el tiempo real de siega por jornada.
          </p>
        </header>

        <MowerCalculatorClient />

        <section className="prose-ctc mx-auto mt-12 max-w-4xl">
          <h2>Cómo interpreta el selector tus parámetros de jardín</h2>
          <table>
            <thead>
              <tr>
                <th>Superficie del césped</th>
                <th>Ancho de corte recomendado</th>
                <th>Tecnología óptima</th>
                <th>Tiempo medio por siega</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>50 a 150 m²</td>
                <td>30 – 38 cm</td>
                <td>Manual helicoidal, eléctrico 1200W o batería 18V/36V</td>
                <td>10 – 20 min</td>
              </tr>
              <tr>
                <td>150 a 500 m²</td>
                <td>37 – 43 cm</td>
                <td>Batería 36V–56V brushless o robot autónomo</td>
                <td>20 – 35 min (0 min robot)</td>
              </tr>
              <tr>
                <td>500 a 1,500 m²</td>
                <td>46 – 53 cm</td>
                <td>Gasolina 4T autopropulsado (140–200 cc) o robot RTK</td>
                <td>35 – 75 min</td>
              </tr>
              <tr>
                <td>Más de 1,500 m²</td>
                <td>92 – 122 cm</td>
                <td>Tractor cortacésped hidrostático o giro cero</td>
                <td>25 – 60 min</td>
              </tr>
            </tbody>
          </table>
          <p>
            ¿Ya tienes máquina de gasolina? Revisa nuestra{" "}
            <Link href="/curiosidades/que-aceite-lleva-un-corta-cesped-descubre-el-lubricante-ideal-para-tu-maquina/">
              guía de aceites SAE 30 vs 10W-30 para cortacésped
            </Link>{" "}
            y qué{" "}
            <Link href="/curiosidades/que-combustible-lleva-la-maquina-de-cortar-pasto-alimenta-tu-jardin-con-la-energia-adecuada/">
              gasolina sin etanol conviene utilizar
            </Link>{" "}
            para proteger el carburador.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
