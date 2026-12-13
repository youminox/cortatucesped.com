import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Pagination from "@/components/Pagination";
import {
  getCategories,
  getCategory,
  getPublishedByCategory,
} from "@/lib/articles-server";
import { ITEMS_PER_PAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const hub = getCategory(categoria);
  if (!hub) return { title: "Categoría no encontrada" };
  return {
    title: `${hub.name}: Guías Técnicas y Comparativas`,
    description: hub.description,
    alternates: { canonical: `${SITE_URL}/${hub.slug}/` },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const hub = getCategory(categoria);
  if (!hub) notFound();

  const allInCat = getPublishedByCategory(hub.slug);
  const totalPages = Math.max(1, Math.ceil(allInCat.length / ITEMS_PER_PAGE));
  const slice = allInCat.slice(0, ITEMS_PER_PAGE);
  const otherCats = getCategories().filter((c) => c.slug !== hub.slug);

  return (
    <>
      <Header variant="light" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${hub.name} — ${SITE_NAME}`,
          description: hub.description,
          url: `${SITE_URL}/${hub.slug}/`,
          numberOfItems: allInCat.length,
        }}
      />

      <main className="wrap py-8 sm:py-10">
        <Breadcrumbs
          items={[{ label: "Inicio", href: "/" }, { label: hub.name }]}
        />

        <header className="mb-8 rounded-3xl bg-gradient-to-br from-[#07190f] via-[#0d2b1b] to-[#14432a] p-7 text-white sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#a3e635] text-2xl">
              {hub.icon}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-100">
              {allInCat.length} guías activas · Página 1 de {totalPages}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            {hub.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            {hub.description}
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((art, idx) => (
            <ArticleCard key={art.path} article={art} priority={idx < 3} />
          ))}
        </div>

        <Pagination basePath={`/${hub.slug}/`} currentPage={1} totalPages={totalPages} />

        <section className="mt-14 border-t border-[#dbe7dd] pt-8">
          <h2 className="text-lg font-extrabold text-[#07190f]">Otras especialidades de {SITE_NAME}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {otherCats.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}/`}
                className="rounded-full border border-[#cde0d0] bg-[#f7faf6] px-4 py-2 text-xs font-bold text-[#14532d] hover:bg-[#e9f7ec]"
              >
                {c.icon} {c.name}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
