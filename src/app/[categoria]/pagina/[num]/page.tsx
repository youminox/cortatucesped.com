import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Pagination from "@/components/Pagination";
import { getCategory, getPublishedByCategory } from "@/lib/articles-server";
import { ITEMS_PER_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; num: string }>;
}): Promise<Metadata> {
  const { categoria, num } = await params;
  const hub = getCategory(categoria);
  const pageNum = Number(num);
  if (!hub || !Number.isInteger(pageNum) || pageNum < 2) {
    return { title: "Página no encontrada" };
  }
  return {
    title: `${hub.name} — Página ${pageNum}`,
    description: `${hub.description} Archivo página ${pageNum}.`,
    alternates: { canonical: `${SITE_URL}/${hub.slug}/pagina/${pageNum}/` },
  };
}

export default async function CategoryPaginationPage({
  params,
}: {
  params: Promise<{ categoria: string; num: string }>;
}) {
  const { categoria, num } = await params;
  const hub = getCategory(categoria);
  if (!hub) notFound();

  const pageNum = Number(num);
  if (pageNum === 1) redirect(`/${hub.slug}/`);
  if (!Number.isInteger(pageNum) || pageNum < 2) notFound();

  const allInCat = getPublishedByCategory(hub.slug);
  const totalPages = Math.max(1, Math.ceil(allInCat.length / ITEMS_PER_PAGE));
  if (pageNum > totalPages) notFound();

  const start = (pageNum - 1) * ITEMS_PER_PAGE;
  const slice = allInCat.slice(start, start + ITEMS_PER_PAGE);

  return (
    <>
      <Header variant="light" />
      <main className="wrap py-8 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: hub.name, href: `/${hub.slug}/` },
            { label: `Página ${pageNum}` },
          ]}
        />
        <header className="mb-8 rounded-3xl bg-[#07190f] p-7 text-white">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#a3e635]">
            {hub.icon} {hub.name} · Página {pageNum} de {totalPages}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-white">
            {hub.name} — Página {pageNum}
          </h1>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((art) => (
            <ArticleCard key={art.path} article={art} />
          ))}
        </div>

        <Pagination basePath={`/${hub.slug}/`} currentPage={pageNum} totalPages={totalPages} />
      </main>
      <Footer />
    </>
  );
}
