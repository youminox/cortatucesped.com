import { NextResponse, type NextRequest } from "next/server";
import wpIdMapRaw from "../data/wp-id-map.json";
import pruned410Raw from "../data/pruned-410.json";

type IdEntry = { status: 301; target: string } | { status: 410 };
const idMap = wpIdMapRaw as Record<string, IdEntry>;
const prunedSet = new Set<string>(pruned410Raw as string[]);

const WP_CAT_ID_MAP: Record<string, string> = {
  "1": "/",
  "3": "/cortacesped-gasolina/",
  "4": "/mantenimiento-y-motores/",
  "5": "/cortacesped-bateria/",
};

const HTML_410 = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Contenido retirado | CortaTuCésped</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#0a1c12;color:#f8faf7;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
    .card{max-width:560px;background:#122b1d;border:1px solid #1f4b32;border-radius:20px;padding:36px}
    .badge{display:inline-block;background:#84cc16;color:#0a1c12;font-weight:800;font-size:12px;padding:4px 10px;border-radius:999px;letter-spacing:.06em;text-transform:uppercase}
    h1{margin:14px 0 10px;font-size:28px;line-height:1.15}
    p{color:#cbd5e1;line-height:1.6}
    .links{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
    a{background:#16a34a;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:10px;font-size:14px}
    a.sec{background:#1f4b32;color:#f8faf7}
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">HTTP 410 Gone</span>
    <h1>Este contenido antiguo fue retirado</h1>
    <p>Hemos depurado nuestro archivo histórico para mantener únicamente comparativas verificadas de cortacéspedes, robots sin cable, desbrozadoras y mantenimiento mecánico real.</p>
    <div class="links">
      <a href="/">Ir a CortaTuCésped</a>
      <a class="sec" href="/calculadora-cortacesped/">Calculadora del Cortacésped Ideal</a>
      <a class="sec" href="/cortacesped-bateria/">Cortacéspedes a Batería</a>
    </div>
  </main>
</body>
</html>`;

function gone410() {
  return new NextResponse(HTML_410, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Parámetros heredados de WordPress (?p=, ?page_id=, ?attachment_id=, ?cat=)
  if (pathname === "/") {
    const wpId =
      searchParams.get("p") ||
      searchParams.get("page_id") ||
      searchParams.get("attachment_id");
    if (wpId !== null) {
      const entry = idMap[wpId];
      if (!entry) return NextResponse.redirect(new URL("/", request.url), 301);
      if (entry.status === 410) return gone410();
      return NextResponse.redirect(new URL(entry.target, request.url), 301);
    }
    const catId = searchParams.get("cat");
    if (catId !== null) {
      const target = WP_CAT_ID_MAP[catId] || "/";
      return NextResponse.redirect(new URL(target, request.url), 301);
    }
  }

  // 2. Bajas definitivas SEO (410 Gone) de clones doorway 2025-2026 y contenido fuera de nicho
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (prunedSet.has(normalized)) {
    return gone410();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|img/|favicon.ico|icon.svg|ads.txt|robots.txt|sitemap).*)",
  ],
};
