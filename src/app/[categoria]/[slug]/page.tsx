import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getArticleByRoute,
  getCategories,
  getCategory,
  getRelatedArticles,
  isArticlePublished,
} from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const doc = getArticleByRoute(categoria, slug);
  if (!doc) return { title: "Artículo no encontrado" };

  const published = isArticlePublished(doc);
  const canonicalUrl = `${SITE_URL}${doc.path}`;

  return {
    title: doc.seoTitle || doc.title,
    description: doc.metaDescription || doc.excerpt,
    alternates: { canonical: canonicalUrl },
    robots: published
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: doc.seoTitle || doc.title,
      description: doc.metaDescription || doc.excerpt,
      publishedTime: doc.datePublished,
      modifiedTime: doc.dateModified,
      ...(doc.image?.src
        ? {
            images: [
              {
                url: `${SITE_URL}${doc.image.src}`,
                width: doc.image.width || 1200,
                height: doc.image.height || 675,
                alt: doc.image.alt,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const doc = getArticleByRoute(categoria, slug);
  if (!doc) notFound();

  const hub = getCategory(doc.category) || getCategories()[0];
  const related = getRelatedArticles(doc.path);

  return <ArticleLayout article={doc} hub={hub} related={related} />;
}
