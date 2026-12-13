import Link from "next/link";
import { getCategories } from "@/lib/articles-server";
import { SITE_NAME } from "@/lib/site";

export default function Header({ variant = "light" }: { variant?: "light" | "dark" }) {
  const categories = getCategories();
  const isDark = variant === "dark";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDark
          ? "border-white/10 bg-[#07190f]/90 text-white"
          : "border-[#dbe7dd] bg-white/95 text-[#0f1f16]"
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14432a] text-lg text-[#a3e635] shadow-xs">
            🌱
          </span>
          <span className="text-lg font-extrabold" style={{ fontFamily: "var(--display)" }}>
            {SITE_NAME}
            <span className="text-[#16a34a]">.com</span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
          {categories.slice(0, 6).map((c) => (
            <Link
              key={c.slug}
              href={`/${c.slug}/`}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isDark
                  ? "text-emerald-100/90 hover:bg-white/10 hover:text-white"
                  : "text-[#33453b] hover:bg-[#edf6ee] hover:text-[#14532d]"
              }`}
            >
              {c.shortName}
            </Link>
          ))}
          <Link
            href="/mantenimiento-y-motores/"
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              isDark
                ? "text-emerald-100/90 hover:bg-white/10 hover:text-white"
                : "text-[#33453b] hover:bg-[#edf6ee] hover:text-[#14532d]"
            }`}
          >
            Motores y Aceite
          </Link>
          <Link
            href="/calculadora-cortacesped/"
            className="ml-2 rounded-full bg-[#a3e635] px-3.5 py-1.5 text-xs font-extrabold text-[#07190f] shadow-xs transition hover:bg-[#bef264]"
          >
            Calculadora m²
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/calculadora-cortacesped/"
            className="rounded-full bg-[#a3e635] px-3 py-1.5 text-xs font-extrabold text-[#07190f]"
          >
            Calculadora m²
          </Link>
        </div>
      </div>

      {/* Sub-barra móvil desplazable para acceso rápido a todos los silos */}
      <div
        className={`flex gap-1.5 overflow-x-auto border-t px-4 py-2 lg:hidden ${
          isDark ? "border-white/10 bg-[#0d2b1b]/95" : "border-[#ebf2ec] bg-[#f7faf6]"
        }`}
      >
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/${c.slug}/`}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
              isDark
                ? "bg-white/10 text-emerald-100"
                : "border border-[#dbe7dd] bg-white text-[#1f3a29]"
            }`}
          >
            {c.icon} {c.shortName}
          </Link>
        ))}
      </div>
    </header>
  );
}
