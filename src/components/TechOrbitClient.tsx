"use client";

import { useState } from "react";
import Link from "next/link";

const TECHS = [
  {
    id: "bateria",
    icon: "🔋",
    name: "Batería Li-Ion (18V–80V)",
    range: "100 a 700 m²",
    noise: "74–82 dB",
    maintenance: "Muy bajo (sin aceite ni bujías)",
    verdict: "La opción más equilibrada hoy para jardines residenciales: arranque por botón, peso contenido y baterías intercambiables con bordeadora y soplador.",
    href: "/cortacesped-bateria/",
  },
  {
    id: "gasolina",
    icon: "⛽",
    name: "Gasolina 4T Autopropulsado",
    range: "500 a 2,000 m²",
    noise: "94–98 dB",
    maintenance: "Medio (aceite SAE 30 / 10W-30, bujía, filtro)",
    verdict: "Imbatible en hierba alta, húmeda o terrenos con pendiente gracias al par de sus motores OHV de 140–200 cc y chasis de acero.",
    href: "/cortacesped-gasolina/",
  },
  {
    id: "robot",
    icon: "🤖",
    name: "Robot Cortacésped RTK / Cable",
    range: "200 a 3,000 m²",
    noise: "55–62 dB",
    maintenance: "Mínimo (cambio de microcuchillas cada 2–3 meses)",
    verdict: "Corta milímetros cada día aplicando mulching natural que densifica el césped y elimina las malas hierbas sin esfuerzo semanal.",
    href: "/robots-cortacesped/",
  },
  {
    id: "electrico",
    icon: "⚡",
    name: "Eléctrico con Cable (1200W–1800W)",
    range: "50 a 350 m²",
    noise: "88–94 dB",
    maintenance: "Mínimo (limpieza y afilado de cuchilla)",
    verdict: "Máxima relación potencia/precio en parcelas despejadas cerca de una toma eléctrica, sin coste de reposición de baterías.",
    href: "/cortacesped-electrico/",
  },
  {
    id: "tractor",
    icon: "🚜",
    name: "Tractor y Manual Helicoidal",
    range: "50 m² (manual) · >1,500 m² (tractor)",
    noise: "65 dB / 99 dB",
    maintenance: "Ajuste de cilindro o servicio anual 4T",
    verdict: "Dos extremos de precisión: el helicoidal logra corte tipo green en patios pequeños y el tractor hidrostático domina fincas extensas.",
    href: "/tractores-y-manuales/",
  },
  {
    id: "desbrozadora",
    icon: "🌿",
    name: "Desbrozadoras y Escarificadores",
    range: "Bordes, maleza y renovación anual",
    noise: "80–102 dB",
    maintenance: "Hilo de nylon, cabezal y limpieza de púas",
    verdict: "Complementos indispensables para rematar muros, desbrozar pasto duro y retirar el fieltro (thatch) que asfixia las raíces en primavera y otoño.",
    href: "/desbrozadoras-y-bordes/",
  },
];

export default function TechOrbitClient() {
  const [active, setActive] = useState(TECHS[0]);

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-center">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
        {TECHS.map((t) => {
          const isSel = t.id === active.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t)}
              className={`group rounded-2xl border p-4 text-left transition duration-200 ${
                isSel
                  ? "border-[#16a34a] bg-[#07190f] text-white shadow-lg -translate-y-0.5"
                  : "border-[#dbe7dd] bg-white text-[#0f1f16] hover:border-[#16a34a]/50 hover:bg-[#f7faf6]"
              }`}
            >
              <span className="text-2xl">{t.icon}</span>
              <p className={`mt-2 text-sm font-extrabold leading-snug ${isSel ? "text-white" : "text-[#07190f]"}`}>
                {t.name}
              </p>
              <p className={`mt-1 text-[11px] font-medium ${isSel ? "text-[#a3e635]" : "text-[#5a6d62]"}`}>
                {t.range}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-[#cde0d0] bg-[#f7faf6] p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0d2b1b] text-2xl shadow-sm">
            {active.icon}
          </span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#166534]">
              Radiografía Técnica
            </p>
            <h3 className="text-xl font-extrabold text-[#07190f]">{active.name}</h3>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#33453b]">{active.verdict}</p>
        <dl className="mt-4 space-y-2 rounded-2xl border border-[#dbe7dd] bg-white p-4 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#5a6d62]">Superficie ideal</dt>
            <dd className="font-bold text-[#07190f]">{active.range}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#5a6d62]">Nivel sonoro típico</dt>
            <dd className="font-bold text-[#07190f]">{active.noise}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#5a6d62]">Mantenimiento</dt>
            <dd className="font-bold text-[#07190f] text-right">{active.maintenance}</dd>
          </div>
        </dl>
        <Link href={active.href} className="btn btn-primary mt-5 w-full text-sm">
          Explorar comparativas de esta tecnología →
        </Link>
      </div>
    </div>
  );
}
