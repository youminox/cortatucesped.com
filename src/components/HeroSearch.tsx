"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

interface SearchItem {
  t: string;
  p: string;
  c: string;
  y: string;
  k: string;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export default function HeroSearch({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");

  const matches = useMemo(() => {
    const clean = norm(q.trim());
    if (clean.length < 2) return [];
    const tokens = clean.split(/\s+/).filter(Boolean);
    return items
      .filter((it) => {
        const hay = norm(`${it.t} ${it.k} ${it.c}`);
        return tokens.every((tk) => hay.includes(tk));
      })
      .slice(0, 8);
  }, [q, items]);

  return (
    <div className="relative mt-6 max-w-xl">
      <div className="flex items-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md focus-within:border-[#a3e635] focus-within:bg-white/15">
        <span className="pl-4 text-emerald-200" aria-hidden="true">🔍</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por modelo, m², aceite SAE 30, robot RTK, cuchillas..."
          aria-label="Buscar guías y comparativas de cortacésped"
          className="w-full bg-transparent px-3 py-3.5 text-sm text-white placeholder-emerald-200/70 focus:outline-none"
        />
      </div>

      {matches.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-[#cde0d0] bg-white p-2 shadow-2xl">
          {matches.map((m) => (
            <li key={m.p}>
              <Link
                href={m.p}
                onClick={() => setQ("")}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs hover:bg-[#f0fdf4]"
              >
                <span className="font-bold text-[#07190f]">{m.t}</span>
                <span className="shrink-0 rounded-full bg-[#e9f7ec] px-2 py-0.5 text-[10px] font-bold text-[#14532d]">
                  {m.y === "transactional" ? "Comparativa" : "Guía"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
