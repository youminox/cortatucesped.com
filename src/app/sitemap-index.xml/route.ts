import { getCategories, getPublishedByCategory, getTodayIso } from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const today = getTodayIso();
  const categories = getCategories();

  const maps: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/sitemaps/pages.xml`, lastmod: today },
  ];

  for (const cat of categories) {
    const arts = getPublishedByCategory(cat.slug);
    if (arts.length > 0) {
      const latest = arts.reduce(
        (acc, a) => (a.dateModified > acc ? a.dateModified : acc),
        arts[0].dateModified || today
      );
      maps.push({ loc: `${SITE_URL}/sitemaps/${cat.slug}.xml`, lastmod: latest });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${maps
  .map(
    (m) => `  <sitemap>
    <loc>${m.loc}</loc>
    <lastmod>${m.lastmod}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
