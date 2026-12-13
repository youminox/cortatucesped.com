import Link from "next/link";

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (p: number) => (p <= 1 ? `${basePath}` : `${basePath}pagina/${p}/`);
  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) {
      pages.push(p);
    }
  }

  return (
    <nav aria-label="Paginación de artículos" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          rel="prev"
          className="rounded-xl border border-[#cde0d0] bg-white px-3.5 py-2 text-xs font-bold text-[#14532d] hover:bg-[#e9f7ec]"
        >
          ← Anterior
        </Link>
      )}

      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const showEllipsis = prev && p - prev > 1;
        return (
          <span key={p} className="inline-flex items-center gap-2">
            {showEllipsis && <span className="px-1 text-xs text-slate-400">…</span>}
            {p === currentPage ? (
              <span
                aria-current="page"
                className="rounded-xl bg-[#14432a] px-3.5 py-2 text-xs font-extrabold text-white"
              >
                {p}
              </span>
            ) : (
              <Link
                href={pageHref(p)}
                className="rounded-xl border border-[#cde0d0] bg-white px-3.5 py-2 text-xs font-bold text-[#1f3a29] hover:bg-[#e9f7ec]"
              >
                {p}
              </Link>
            )}
          </span>
        );
      })}

      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          rel="next"
          className="rounded-xl border border-[#cde0d0] bg-white px-3.5 py-2 text-xs font-bold text-[#14532d] hover:bg-[#e9f7ec]"
        >
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
