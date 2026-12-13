import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry } from "@/lib/articles-server";

export default function ArticleCard({
  article,
  categoryLabel,
  priority = false,
}: {
  article: ArticleIndexEntry;
  categoryLabel?: string;
  priority?: boolean;
}) {
  const hasImg = Boolean(article.image?.src);
  const isTx = article.type === "transactional";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#dbe7dd] bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#16a34a]/60 hover:shadow-lg">
      {hasImg && article.image ? (
        <Link href={article.path} className="relative block aspect-[16/9] w-full overflow-hidden bg-[#0d2b1b]">
          <Image
            src={article.image.src}
            alt={article.image.alt}
            width={1200}
            height={675}
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
              isTx ? "bg-[#a3e635] text-[#07190f]" : "bg-[#07190f]/85 text-emerald-100"
            }`}
          >
            {isTx ? "Comparativa" : "Guía Técnica"}
          </span>
        </Link>
      ) : (
        <div className="flex items-center justify-between border-b border-[#ebf2ec] bg-[#f7faf6] px-4 py-2.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              isTx ? "bg-[#e9f7ec] text-[#14532d]" : "bg-slate-200/80 text-slate-800"
            }`}
          >
            {isTx ? "Comparativa Comercial" : "Guía Técnica"}
          </span>
          <span className="text-[11px] font-semibold text-[#5a6d62]">{article.readingMinutes} min</span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {categoryLabel && (
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
            {categoryLabel}
          </p>
        )}
        <h3 className="mt-1 text-base font-extrabold leading-snug text-[#07190f] group-hover:text-[#166534]">
          <Link href={article.path} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-[#4b5d52]">
          {article.excerpt}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-[#ebf2ec] pt-3 text-[11px] font-semibold text-[#4b5d52]">
          <span>{article.words.toLocaleString("es-ES")} palabras</span>
          <span className="text-[#166534]">Leer guía →</span>
        </div>
      </div>
    </article>
  );
}
