import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export interface Crumb {
  label: string;
  href?: string;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.label,
      item: c.href ? `${SITE_URL}${c.href}` : undefined,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Ruta de navegación" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#4b5d52]">
        {items.map((c, i) => (
          <span key={`${c.label}-${i}`} className="inline-flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true" className="text-slate-400">/</span>}
            {c.href && i < items.length - 1 ? (
              <Link href={c.href} className="hover:text-[#166534] hover:underline">
                {c.label}
              </Link>
            ) : (
              <span className="text-[#0f1f16] font-semibold">{c.label}</span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
