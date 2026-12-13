import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header variant="light" />
      <main className="wrap py-20 text-center">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">Error 404</p>
        <h1 className="mt-2 text-4xl font-extrabold text-[#07190f]">Página no encontrada</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#4b5d52]">
          La ruta que buscas no existe o fue sustituida por una guía técnica más completa.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary text-sm">
            Volver a CortaTuCésped
          </Link>
          <Link href="/calculadora-cortacesped/" className="btn btn-lime text-sm">
            Ir a la Calculadora m²
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
