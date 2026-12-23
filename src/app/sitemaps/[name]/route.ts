import {
  getCategories,
  getCategory,
  getPublishedByCategory,
  getTodayIso,
} from "@/lib/articles-server";
import { ITEMS_PER_PAGE, LAUNCH_DATE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const xmlEsc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const clean = name.replace(/\.xml$/i, "");
  const today = getTodayIso();

  const urls: { loc: string; lastmod: string; changefreq: string; priority: string }[] = [];

  if (clean === "pages") {
    const staticPages = [
      { path: "/", priority: "1.0", freq: "daily" },
      { path: "/calculadora-cortacesped/", priority: "0.9", freq: "weekly" },
      { path: "/sobre-nosotros/", priority: "0.5", freq: "monthly" },
      { path: "/carlos-eden-lingan-borja/", priority: "0.6", freq: "monthly" },
      { path: "/contacto/", priority: "0.4", freq: "monthly" },
      { path: "/aviso-afiliados-amazon/", priority: "0.3", freq: "yearly" },
      { path: "/aviso-legal/", priority: "0.3", freq: "yearly" },
      { path: "/politica-de-privacidad/", priority: "0.3", freq: "yearly" },
      { path: "/politica-de-cookies/", priority: "0.3", freq: "yearly" },
      { path: "/terminos-y-condiciones/", priority: "0.3", freq: "yearly" },
    ];
    for (const p of staticPages) {
      urls.push({
        loc: `${SITE_URL}${p.path}`,
        lastmod: p.path === "/" ? today : LAUNCH_DATE,
        changefreq: p.freq,
        priority: p.priority,
      });
    }
    for (const cat of getCategories()) {
      const arts = getPublishedByCategory(cat.slug);
      urls.push({
        loc: `${SITE_URL}/${cat.slug}/`,
        lastmod: today,
        changefreq: "daily",
        priority: "0.85",
      });
      const totalPages = Math.ceil(arts.length / ITEMS_PER_PAGE);
      for (let p = 2; p <= totalPages; p++) {
        urls.push({
          loc: `${SITE_URL}/${cat.slug}/pagina/${p}/`,
          lastmod: today,
          changefreq: "weekly",
          priority: "0.6",
        });
      }
    }
  } else {
    const hub = getCategory(clean);
    if (!hub) {
      return new Response("Not Found", { status: 404 });
    }
    const arts = getPublishedByCategory(hub.slug);
    for (const a of arts) {
      urls.push({
        loc: `${SITE_URL}${a.path}`,
        lastmod: a.dateModified || a.releaseAt || LAUNCH_DATE,
        changefreq: "monthly",
        priority: a.type === "transactional" ? "0.8" : "0.7",
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${xmlEsc(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
